import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "InterviewZone",
  description: "Practice Interviews Like It's Real",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900">
        <Navbar />
        {children}
      </body>
    </html>
  );
}

function Navbar() {
  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
        <a href="/" className="text-xl font-bold text-blue-600">
          InterviewZone
        </a>

        <div className="flex gap-8 text-gray-600">
          <a href="/dashboard" className="hover:text-blue-600">
            Dashboard
          </a>
          <a href="/roles" className="hover:text-blue-600">
            Practice
          </a>
        </div>
      </div>
    </nav>
  );
}


