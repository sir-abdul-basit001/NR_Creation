export default function Footer() {
  return (
    <footer className="foot">
      {/* Footer brand */}
      <div className="logo big">
        NR <em>Creation</em>
      </div>

      {/* Social media links */}
      <div className="footer-socials">
        <a
          href="https://www.facebook.com/Narmeencraft"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Facebook"
        >
          <i className="fab fa-facebook" />
        </a>

        <span>·</span>

        <a
          href="https://www.instagram.com/nrcreation2922/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
        >
          <i className="fab fa-instagram" />
        </a>
      </div>

      {/* Copyright */}
      <small>
        © NR Creation · Created By{" "}
        <a
          href="https://sir-abdul-basit-portfolio.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
        >
          AbdulBasit
        </a>
      </small>
    </footer>
  )
}
