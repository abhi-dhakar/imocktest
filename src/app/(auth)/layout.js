import Navbar from "@/components/Navbar";

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-surface dark:bg-surface-dark">
      <Navbar />
      {children}
    </div>
  );
}
