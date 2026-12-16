import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import { usePageTitle } from "../lib/utils";

export default function NotFound() {
  usePageTitle("Страница не найдена");
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <div className="text-6xl">🛸</div>
      <div className="mt-4 font-display text-6xl font-extrabold text-primary/70">404</div>
      <h1 className="mt-3 font-display text-2xl font-bold sm:text-3xl">Страница потерялась в звёздном море</h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        Такой страницы нет или она была перемещена. Попробуйте вернуться на главную или воспользоваться поиском (Ctrl + K).
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <Link to="/" className="btn btn-primary">
          <ArrowLeft className="h-4 w-4" /> На главную
        </Link>
        <Link to="/interactive-map" className="btn">
          <Compass className="h-4 w-4" /> К карте
        </Link>
        <Link to="/articles" className="btn">
          К статьям
        </Link>
      </div>
    </div>
  );
}
