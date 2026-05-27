export const metadata = {
  title: "Mase.ai",
  description: "A calm, intelligent assistant — ready to think alongside you.",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#ffffff" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Mase.ai" />
      </head>
      <body style={{ margin: 0, padding: 0, height: "100dvh", overflow: "hidden" }}>
        {children}
      </body>
    </html>
  );
}
