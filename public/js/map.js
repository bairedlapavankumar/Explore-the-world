if (typeof mapToken !== "undefined" && mapToken && typeof listing !== "undefined" && listing.geometry && Array.isArray(listing.geometry.coordinates)) {
  mapboxgl.accessToken = mapToken;

  const coords = listing.geometry.coordinates;
  const map = new mapboxgl.Map({
    container: "map",
    style: "mapbox://styles/mapbox/streets-v12",
    center: coords,
    zoom: 11
  });

  map.addControl(new mapboxgl.NavigationControl(), "top-right");

  const title = listing.title || listing.name || "Destination";
  const subtitle = listing.location ? `${listing.location}, ${listing.country || ""}` : listing.country || "";

  new mapboxgl.Marker({ color: "#008cff" })
    .setLngLat(coords)
    .setPopup(
      new mapboxgl.Popup({ offset: 25 }).setHTML(`
        <div style="font-family: 'Plus Jakarta Sans', sans-serif; padding: 4px;">
          <h6 style="margin: 0 0 4px; font-weight: 700; color: #051322;">${title}</h6>
          <p style="margin: 0 0 6px; font-size: 12px; color: #4a4a4a;">${subtitle}</p>
          <a href="https://www.google.com/maps/search/?api=1&query=${coords[1]},${coords[0]}" target="_blank" style="font-size: 12px; color: #008cff; font-weight: 600; text-decoration: none;">
            Open in Google Maps &rarr;
          </a>
        </div>
      `)
    )
    .addTo(map);
}
