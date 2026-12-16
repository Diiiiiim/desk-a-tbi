/**
 * App.tsx — Desk-A TBI (multi-foyers)
 *
 * Architecture d'URL :
 *   /                  → liste des foyers disponibles
 *   /f/:slug           → accueil du foyer
 *   /f/:slug/activites → etc. (toutes les routes existantes, inchangées)
 *
 * Le slug est extrait de l'URL réelle puis utilisé comme `base` Wouter,
 * ce qui permet à toutes les pages existantes de continuer à naviguer
 * avec des chemins absolus ("/activites", "/admin", ...) sans aucune
 * modification : Wouter ajoute/retire le préfixe /f/:slug automatiquement.
 */
import ThemeApplier from "@/components/ThemeApplier";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Router as WouterRouter, Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { DataProvider } from "./contexts/DataContext";
import { FoyerProvider, useFoyer } from "./contexts/FoyerContext";
import FoyerSelector from "./pages/FoyerSelector";
import FoyerNotFound from "./pages/FoyerNotFound";
import FoyerSuspended from "./pages/FoyerSuspended";
import BrandBadge from "./components/BrandBadge";
import KioskGuard from "./components/KioskGuard";
import { KioskProvider } from "./contexts/KioskContext";
import SuperAdmin from "./pages/SuperAdmin";
import Home from "./pages/Home";
import Activites from "./pages/Activites";
import ActivitesChoix from "./pages/ActivitesChoix";
import MenuChoix from "./pages/MenuChoix";
import MenuPage from "./pages/MenuPage";
import Educateurs from "./pages/Educateurs";
import Informations from "./pages/Informations";
import Meteo from "./pages/Meteo";
import Timeline from "./pages/Timeline";
import MonAgenda from "./pages/MonAgenda";
import Communication from "./pages/Communication";
import Anniversaires from "./pages/Anniversaires";
import Admin from "./pages/Admin";

import Ic from "@/components/Ic";
function FoyerRoutes() {
  return (
    <>
      <ThemeApplier />
      <BrandBadge />
      <KioskGuard />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/activites" component={ActivitesChoix} />
        <Route path="/activites/matin">
          {() => <Activites horaire="matin" />}
        </Route>
        <Route path="/activites/apres-midi">
          {() => <Activites horaire="apres-midi" />}
        </Route>
        <Route path="/menu" component={MenuChoix} />
        <Route path="/menu-midi">
          {() => <MenuPage type="midi" />}
        </Route>
        <Route path="/menu-soir">
          {() => <MenuPage type="soir" />}
        </Route>
        <Route path="/educateurs" component={Educateurs} />
        <Route path="/informations" component={Informations} />
        <Route path="/meteo" component={Meteo} />
        <Route path="/timeline" component={Timeline} />
        <Route path="/mon-agenda" component={MonAgenda} />
        <Route path="/communication" component={Communication} />
        <Route path="/anniversaires" component={Anniversaires} />
        <Route path="/admin" component={Admin} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

/** Résout le slug → foyer_id, puis monte les données + les routes du foyer */
function FoyerApp({ slug }: { slug: string }) {
  return (
    <FoyerProvider slug={slug}>
      <FoyerGate slug={slug} />
    </FoyerProvider>
  );
}

function FoyerGate({ slug }: { slug: string }) {
  const { foyerId, nom, loading, notFound, suspended } = useFoyer();

  if (notFound) {
    return <FoyerNotFound slug={slug} />;
  }

  if (suspended) {
    return <FoyerSuspended nom={nom} />;
  }

  if (loading || !foyerId) {
    return (
      <div
        style={{
          width: "100vw",
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--n13)",
          color: "var(--cffd600)",
          fontFamily: "'Baloo 2', sans-serif",
          fontWeight: 700,
          fontSize: "1.4rem",
        }}
      >
        <Ic n="loader" /> Chargement du foyer...
      </div>
    );
  }

  return (
    <DataProvider foyerId={foyerId}>
      <WouterRouter base={`/f/${slug}`}>
        <FoyerRoutes />
      </WouterRouter>
    </DataProvider>
  );
}

/** Détermine quoi afficher selon l'URL réelle du navigateur */
function RootRouter() {
  const path = window.location.pathname;

  if (path === "/super-admin" || path.startsWith("/super-admin/")) {
    return <SuperAdmin />;
  }

  const match = path.match(/^\/f\/([^/]+)/);

  if (match) {
    const slug = match[1];
    return <FoyerApp slug={slug} />;
  }

  return <FoyerSelector />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <KioskProvider>
            <RootRouter />
          </KioskProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
