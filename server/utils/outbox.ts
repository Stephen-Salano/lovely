import { createTransport } from 'nodemailer'
import type { Transporter } from 'nodemailer'

/*
 * Guests never wait on email. A wish is saved first, then a job lands in this outbox,
 * which a single worker sends one at a time, spaced out, retrying with growing waits.
 * Mailtrap rejects bursts ("too many emails per second") and caps daily and monthly
 * volume; all of those are retried later instead of being lost. The outbox lives on
 * the private volume, so a restart picks up where it left off.
 */

interface OutboxJob {
  id: string
  wishId: string
  attempts: number
  nextAttemptAt: string
  status: 'pending' | 'sent' | 'failed' | 'cancelled' | 'skipped'
  sentAt?: string
  lastError?: string
}

const file = () => privatePath('outbox.json')
const spacingMs = 2500
const retryDelaysMs = [30_000, 120_000, 600_000, 1_800_000, 3_600_000, 3 * 3_600_000, 6 * 3_600_000, 12 * 3_600_000]

function isJob(value: unknown): value is OutboxJob {
  return isRecord(value) && isString(value.id) && isString(value.wishId) && typeof value.attempts === 'number'
    && isString(value.nextAttemptAt) && ['pending', 'sent', 'failed', 'cancelled', 'skipped'].includes(String(value.status))
}

export function mailConfigured() {
  const config = useRuntimeConfig()
  return Boolean(config.smtpHost && config.smtpUser && config.smtpPass && config.mailFrom && config.albumRecipientEmail)
}

let transport: Transporter | undefined
function mailer() {
  const config = useRuntimeConfig()
  transport ??= createTransport({
    host: config.smtpHost,
    port: Number(config.smtpPort) || 587,
    secure: Number(config.smtpPort) === 465,
    requireTLS: Number(config.smtpPort) !== 465,
    auth: { user: config.smtpUser, pass: config.smtpPass },
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 30_000,
  })
  return transport
}

const dayMs = 86_400_000

/** Emails sent, or still waiting to go, in the last 24 hours. */
function emailsInLastDay(jobs: OutboxJob[], now = Date.now()) {
  return jobs.filter(job => job.status === 'pending' || (job.status === 'sent' && job.sentAt && now - Date.parse(job.sentAt) < dayMs)).length
}

/**
 * Queues the email for a wish. Returns false, and queues nothing, once today's
 * allowance is used up: the wish is still on the wall, Daisy just isn't emailed.
 */
export function enqueueWishEmail(wishId: string) {
  return withLock('outbox', async () => {
    const jobs = await readJsonList(file(), isJob)
    if (emailsInLastDay(jobs) >= Number(useRuntimeConfig().mailDailyLimit || 140))
      return false
    jobs.push({ id: wishId, wishId, attempts: 0, nextAttemptAt: new Date().toISOString(), status: 'pending' })
    await writeJsonAtomic(file(), jobs)
    return true
  })
}

/** Mailtrap's answer when a sending allowance (daily, monthly) is spent: retrying won't help today. */
function isQuotaError(error: unknown) {
  const code = error && typeof error === 'object' && 'responseCode' in error ? Number(error.responseCode) : 0
  const message = error instanceof Error ? error.message : ''
  return (code === 535 || code === 550 || code === 554) && /limit|quota/i.test(message) && !/per second/i.test(message)
}

function updateJob(id: string, change: (job: OutboxJob) => void) {
  return withLock('outbox', async () => {
    const jobs = await readJsonList(file(), isJob)
    const job = jobs.find(entry => entry.id === id)
    if (job) {
      change(job)
      await writeJsonAtomic(file(), jobs)
    }
  })
}

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`)

function wishEmail(wish: StoredWish) {
  const config = useRuntimeConfig()
  const album = new URL('/', config.siteOrigin).href
  const subject = `${wish.name} congratulates you on your graduation 🎓`
  const text = `${wish.name} sends you their congratulations on your graduation.\n\n“${wish.message}”\n\nSee all your wishes in your graduation magazine: ${album}`
  const html = `<div style="font-family:Georgia,serif;color:#312339;max-width:520px;margin:auto;padding:24px">
<p style="font:600 12px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#6c4684">The Graduation Issue</p>
<p style="font-size:20px;line-height:1.4"><strong>${escapeHtml(wish.name)}</strong> sends you their congratulations on your graduation.</p>
<blockquote style="margin:20px 0;padding:16px 20px;background:#f3ecfa;border-left:4px solid #e0468f;font-size:19px;line-height:1.5;white-space:pre-wrap">${escapeHtml(wish.message)}</blockquote>
<p style="font:15px system-ui,sans-serif"><a href="${escapeHtml(album)}" style="color:#6c4684">See all your wishes in your graduation magazine</a></p>
</div>`
  return { subject, text, html }
}

let running = false

/** Sends whatever is due. Safe to call often: only one run happens at a time. */
export async function drainOutbox() {
  if (running || !mailConfigured())
    return
  running = true
  try {
    while (true) {
      const now = Date.now()
      const due = (await readJsonList(file(), isJob)).find(job => job.status === 'pending' && Date.parse(job.nextAttemptAt) <= now)
      if (!due)
        break

      const wish = (await listWishes()).find(entry => entry.id === due.wishId)
      if (!wish) {
        await updateJob(due.id, (job) => { job.status = 'cancelled' })
        continue
      }

      const config = useRuntimeConfig()
      try {
        await mailer().sendMail({ from: config.mailFrom, to: config.albumRecipientEmail, ...wishEmail(wish) })
        await updateJob(due.id, (job) => {
          job.status = 'sent'
          job.sentAt = new Date().toISOString()
          job.attempts++
          delete job.lastError
        })
      }
      catch (error) {
        const reason = error instanceof Error ? error.message.slice(0, 300) : 'Unknown error'
        const quota = isQuotaError(error)
        await updateJob(due.id, (job) => {
          if (quota) {
            job.attempts++
            job.status = 'skipped'
            job.lastError = reason
            return
          }
          const delay = retryDelaysMs[job.attempts]
          job.attempts++
          job.lastError = reason
          if (delay === undefined)
            job.status = 'failed'
          else
            job.nextAttemptAt = new Date(Date.now() + delay).toISOString()
        })
        console.warn(`[outbox] wish email not sent yet (${reason})`)
      }
      await new Promise(resolve => setTimeout(resolve, spacingMs))
    }
  }
  finally {
    running = false
  }
}

/** Counts for Stephen's numbers page. */
export async function outboxStats() {
  const jobs = await readJsonList(file(), isJob)
  return {
    configured: mailConfigured(),
    sent: jobs.filter(job => job.status === 'sent').length,
    waiting: jobs.filter(job => job.status === 'pending').length,
    notSent: jobs.filter(job => job.status === 'failed' || job.status === 'skipped').length,
    lastDay: emailsInLastDay(jobs),
    dailyLimit: Number(useRuntimeConfig().mailDailyLimit || 140),
  }
}
