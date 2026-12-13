import Link from "next/link";

const listeningNotes = [
  { number: "01—04", title: "Set it off.", copy: "Start at “No ID.” Take the run through “Work it out,” “Bounce it Baby” and “10-4” in sequence.", anchor: "bob-track-1" },
  { number: "05—08", title: "Change the temperature.", copy: "“Save me” brings in Lysandra Noir and Zyson. Keep going to “Mi Body” with Lysandra Noir, then through “In the Trenches.”", anchor: "bob-track-5" },
  { number: "09—12", title: "Leave it on.", copy: "“Trance” starts the final stretch. Stay through “Break it” and “Summer Hills” to the closing track.", anchor: "bob-track-9" },
] as const;

export function BobAlbumWorld() {
  return (
    <section id="bob-liner-notes" className="sumg-bob-notes" aria-labelledby="bob-notes-title">
      <div className="mx-auto max-w-7xl px-6 py-12 sm:py-16 lg:px-10">
        <header className="sumg-bob-mast">
          <div><p className="sumg-library-kicker">SUMG Editions / B.O.B. 001</p><h2 id="bob-notes-title">Inside B.O.B.</h2><p>Listening notes for Turkz’s 12-track album. Three ways into the full sequence.</p></div>
          <span aria-hidden="true" className="sumg-bob-stamp">12<br /><small>TRACKS</small></span>
        </header>
        <div className="sumg-bob-grid">
          {listeningNotes.map(note => (
            <article key={note.number}>
              <a href={"#" + note.anchor} className="sumg-bob-index sumg-site-focus" aria-label={"Jump to album tracks " + note.number}>{note.number} <span aria-hidden="true">↘</span></a>
              <h3>{note.title}</h3><p>{note.copy}</p>
            </article>
          ))}
        </div>
        <p className="sumg-bob-colophon"><strong>Behind the sound:</strong> NightWire is credited as producer on all 12 tracks. The exact recording credits, including roles for Deadzone 310, Tidewell and GRVND, are listed below. <Link className="sumg-site-focus" href="/producers">Explore producers</Link>.</p>
      </div>
    </section>
  );
}
