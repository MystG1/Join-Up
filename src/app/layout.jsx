import "./globals.css";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import { AuthProvider } from "./Providers";

export const metadata = {
  title: "Join up !",
  description:
    "Créez, organisez ou rejoignez un évènement autour de chez vous grâce à Join Up, la plateforme qui vous permet de partager vos  activités favorites.",
};

export default function RootLayout({ children }) {
  return (
    <html className=" h-full " lang="fr">
      <body>
        <AuthProvider>{children}</AuthProvider>
        <ToastContainer position="bottom-right" />
      </body>
    </html>
  );
}
