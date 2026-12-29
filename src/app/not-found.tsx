import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="text-3xl font-bold">Page introuvable</h1>
      <Link href="/" className="btn btn-primary mt-6">Retour à l'accueil</Link>
    </div>
  );
}
