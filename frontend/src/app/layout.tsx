import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
import Header from "../components/Header";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

export const metadata: Metadata = {
  title: 'Deep Quiz',
  description: 'The ultimate AI-powered learning and gamification platform.',
  keywords: 'quiz, learning, ai tutor, gamification, battle pass, education',
  openGraph: {
    title: "Deep Quiz",
    description: "Master any topic with AI-generated quizzes.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body>
        <AuthProvider>
          <Header />
          <main className="main-content">
            {children}
          </main>
          <footer className="footer">
            <div className="container">
              <p>&copy; {new Date().getFullYear()} AI Quiz Platform. All rights reserved.</p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
