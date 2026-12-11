import { useEffect, useState } from "react";
import { LedgerProvider, ToastProvider } from "./store";
import { Toasts } from "./ui";
import Landing from "./pages/Landing";
import Student from "./pages/Student";
import Employer from "./pages/Employer";
import Admin from "./pages/Admin";

function useRoute() {
  const read = () => location.hash.replace(/^#\/?/, "").split("?")[0].split("/").filter(Boolean);
  const [parts, setParts] = useState(read);
  useEffect(() => {
    const on = () => { setParts(read()); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return parts;
}

export default function App() {
  const [role, page = ""] = useRoute();
  return (
    <LedgerProvider>
      <ToastProvider render={(t, d) => <Toasts items={t} dismiss={d} />}>
        {role === "student" ? <Student page={page} /> : role === "employer" ? <Employer page={page} /> : role === "admin" ? <Admin page={page} /> : <Landing />}
      </ToastProvider>
    </LedgerProvider>
  );
}
