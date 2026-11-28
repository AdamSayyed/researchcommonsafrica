import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Research Commons Africa",
  description:
    "Peer to Peer Research Collaboration across borders, disciplines and practice",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <footer className="site-footer">
          <strong>Research Commons Africa</strong>
          <p>
            Contact &amp; feedback:{" "}
            <a href="mailto:maryjoasisfoundation@gmail.com">
              maryjoasisfoundation@gmail.com
            </a>
          </p>
          <p>
            <a href="/privacy">Privacy policy</a> ·{" "}
            <a href="/terms">Terms of use</a>
          </p>
        </footer>
      </body>
    </html>
  );
}
