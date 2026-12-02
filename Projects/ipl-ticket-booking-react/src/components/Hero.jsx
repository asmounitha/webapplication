function Hero({ title, subtitle }) {
  return (
    <section className="hero" id="home">
      <div className="wrap">
        <h1>{title}</h1>
        <p>{subtitle}</p>
        <div className="actions">
          <a className="btn btn-primary" href="#matches">
            View Schedule
          </a>
          <a className="btn btn-outline" href="#book-ticket">
            Book Ticket
          </a>
        </div>
      </div>
    </section>
  );
}

export default Hero;