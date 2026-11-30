import { BASES } from '../data/pedagogy.js';
import { texToHtml } from '../math/tex.js';

export function BasesView() {
  return (
    <div className="lesson-wrap">
      <header className="lesson-head">
        <div className="kicker">Prérequis</div>
        <h1>Rappels de maths</h1>
        <p className="lead">
          Les huit outils qui reviennent dans tout le cours. Un rappel synthétique avant d'attaquer les chapitres.
        </p>
      </header>

      {BASES.map(item => (
        <section key={item.id} className="base" id={`bases-${item.id}`}>
          <h2>{item.t}</h2>
          <p className="idea">{item.one}</p>
          <figure className="eq">
            <div className="eq-math">
              <span className="m" dangerouslySetInnerHTML={{ __html: texToHtml(item.tex) }} />
            </div>
            <div className="clair">
              <b>Exemple</b>
              <p>{item.ex}</p>
            </div>
          </figure>
          <p className="where"><b>Usage dans le cours :</b> {item.use}</p>
        </section>
      ))}

      <div className="lesson-done-bar" style={{ marginTop: '44px' }}>
        <a className="btn primary" href="#ch1">Commencer le chapitre 1</a>
      </div>
    </div>
  );
}
