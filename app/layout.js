
import "./globals.css";

export const metadata = {
  title: "TextTools | Free Online Text Toolkit",
  description:
    "Free word counter and AI text formatter. Fast, simple and private.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
