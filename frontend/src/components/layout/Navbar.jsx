export default function Navbar() {
  const navLinks = [
    { label: "About", href: "#about" },
    { label: "Collections", href: "#collections" },
    { label: "Neon", href: "#neon" },
    { label: "Showcase", href: "#showcase" },
    { label: "Process", href: "#process" },
    { label: "Contact", href: "#contact" },
  ]

  return (
    <header className="nav">
      {/* Brand logo */}
      <a href="#hero" className="logo" data-nav>
        NR <em>Creation</em>
      </a>

      {/* Main navigation */}
      <nav id="menu" aria-label="Main">
        {navLinks.map((link) => (
          <a key={link.href} href={link.href} data-nav>
            {link.label}
          </a>
        ))}
      </nav>

      {/* Mobile menu button */}
      <button
        className="burger"
        type="button"
        aria-label="Toggle menu"
        aria-expanded="false"
        aria-controls="menu"
      >
        <span />
        <span />
      </button>
    </header>
  )
}
