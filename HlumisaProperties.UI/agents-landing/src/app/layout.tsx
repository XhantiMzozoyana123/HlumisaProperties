"use client";

import "../globals.css";
import { useEffect } from "react";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  useEffect(() => {
    document.title = "Hlumisa Properties | Agent Sign-Up";
  }, []);

  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <meta
          name="description"
          content="Join Hlumisa Properties as an agent. We provide training and support."
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
