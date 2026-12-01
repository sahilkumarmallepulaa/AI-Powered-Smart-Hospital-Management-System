export function Footer() {
  return (
    <footer className="public-footer">
      <div className="container public-footer-inner">
        <span>
          &copy; {new Date().getFullYear()} SmartMed AI-Powered Hospital Management System
        </span>
        <span>
          Clinical safety &amp; role-based access enforced server-side.
        </span>
      </div>
    </footer>
  );
}

export default Footer;
