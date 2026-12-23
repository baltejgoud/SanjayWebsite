const page = document.documentElement

/** Turn the page into the scroll film, or leave it as pictures and words if the browser cannot run it. */
async function play() {
  page.dataset.film = 'on'
  const scenes = [...document.querySelectorAll<HTMLElement>('[data-scene]')]
  // The words of a scene show while it holds still.
  const watch = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => target.classList.toggle('now', isIntersecting))
    // The browser's own bars take the colour of the page.
    document.querySelector<HTMLMetaElement>('[name=theme-color]')!.content = getComputedStyle(page).getPropertyValue(scenes[0].matches('.now') ? '--string' : '--paper')
  }, { rootMargin: '-82% 0px -18% 0px' })
  scenes.forEach((scene) => watch.observe(scene))
  try {
    const { film } = await import('./film/film')
    await film(document.querySelector('.stage')!, document.querySelector('canvas')!, scenes)
    page.dataset.film = 'ready'
  } catch (error) {
    console.error(error)
    watch.disconnect()
    delete page.dataset.film
  }
}

document.querySelector('.play')!.addEventListener('click', () => {
  play()
  scrollTo({ top: 0 })
})
if (page.dataset.film) play()

export {}
