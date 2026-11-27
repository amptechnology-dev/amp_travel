import { Manrope } from "next/font/google";
import "./fx-extra.css";
import "./foxico.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-manrope",
});

export const metadata = {
  title: "Foxico — Find Your Faraway",
  description: "A cinematic collection of faraway places, from Indonesia to Kerala.",
  openGraph: {
    title: "Foxico — Find Your Faraway",
    description: "A cinematic collection of faraway places, from Indonesia to Kerala.",
    type: "website",
  },
};

export default function FoxicoLayout({ children }) {
  return (
    <html lang="en" className={manrope.variable}>
      <body>{children}</body>
    </html>
  );
}