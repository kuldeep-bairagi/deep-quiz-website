import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../../tailwind-compiled.css";
import { AuthProvider } from "../context/AuthContext";
import { ToastProvider } from "../context/ToastContext";
import Header from "../components/Header";
import Footer from "../components/Footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: 'Deep Quiz — Learn smarter with AI-powered quizzes',
  description: 'Master any subject with personalized quizzes, adaptive learning, and real-time progress tracking.',
  keywords: 'quiz, learning, education, AI, study, practice',
  openGraph: {
    title: "Deep Quiz",
    description: "Learn smarter with AI-powered quizzes.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <ToastProvider>
          <AuthProvider>
            <Header />
            <main className="main-content">
              {children}
            </main>
            <Footer />
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
