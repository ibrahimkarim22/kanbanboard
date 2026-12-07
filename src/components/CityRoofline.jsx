export default function CityRoofline() {
  return <picture className="city-roofline">
    <source media="(max-aspect-ratio: 1/1)" srcSet="/art/space-roofs-tall.webp"/>
    <img src="/art/space-roofs-wide.webp" alt="" draggable="false" decoding="async"
      width="1536" height="370"/>
  </picture>
}
