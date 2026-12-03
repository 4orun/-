import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import GlobalToast from "@/components/GlobalToast";
import LoginModal from "@/components/LoginModal";

export const metadata: Metadata = {
  title: "INU 수강포털",
  description: "인천대학교 교과목 조회 및 수강신청 포털",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <CartProvider>
            {children}
            <GlobalToast />
            <LoginModal />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
