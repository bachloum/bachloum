import { Header } from "@/components/Header";
import { LoginForm } from "@/components/LoginForm";

export default function AdminLoginPage() {
  return (
    <div style={{ minHeight: "100vh" }}>
      <Header />
      <main style={{ maxWidth: 880, margin: "0 auto", padding: "28px 20px 60px" }}>
        <LoginForm />
      </main>
    </div>
  );
}
