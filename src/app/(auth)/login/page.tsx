import type { Metadata } from "next";
import { LoginFormPlaceholder } from "./form-placeholder";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default function LoginPage() {
  return <LoginFormPlaceholder />;
}
