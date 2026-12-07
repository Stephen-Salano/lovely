<template>
  <section id="calendar" class="calendar-page" aria-labelledby="calendar-title">
    <h2 id="calendar-title" class="calendar-page__month" data-reveal>December <span>2026</span></h2>
    <div class="calendar-page__grid" data-reveal role="table" aria-label="The week of Daisy’s graduation">
      <div role="row" class="calendar-page__days">
        <span role="columnheader">Tuesday</span>
        <span role="columnheader">Wednesday</span>
        <span role="columnheader">Thursday</span>
      </div>
      <div role="row" class="calendar-page__week">
        <div role="cell"><span class="calendar-page__date">8</span></div>
        <div role="cell"><span class="calendar-page__date">9</span></div>
        <div role="cell" class="calendar-page__big-day">
          <span class="calendar-page__date">10</span>
          <p class="calendar-page__note">
            <span class="pen pen--circle calendar-page__circled">
              <span><DaisyMark />My Daisy graduates</span>
              <svg class="pen__stroke pen__stroke--circle" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
                <path d="M58 4C30 1 4 8 3 20s26 18 50 17 45-7 44-19S72 1 41 5" pathLength="1" />
              </svg>
            </span>
          </p>
          <svg class="calendar-page__cap" viewBox="0 0 64 48" aria-hidden="true">
            <path d="M32 6 2 18l30 12 30-12Z" />
            <path d="M14 23v11c0 4 8 8 18 8s18-4 18-8V23l-18 7Z" />
            <path class="calendar-page__tassel" d="M56 20v14" />
            <circle class="calendar-page__tassel" cx="56" cy="36" r="2.4" />
          </svg>
        </div>
      </div>
      <div role="row" class="calendar-page__week">
        <div role="cell"><span class="calendar-page__date">15</span></div>
        <div role="cell"><span class="calendar-page__date">16</span></div>
        <div role="cell"><span class="calendar-page__date">17</span></div>
      </div>
    </div>
  </section>
</template>
