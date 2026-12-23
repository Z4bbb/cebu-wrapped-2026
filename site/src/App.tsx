import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Story } from './story/Story';

// read by few, so fetched only when opened
const Barangay = lazy(() => import('./pages/Barangay').then((m) => ({ default: m.Barangay })));
const Other = lazy(() => import('./pages/Other').then((m) => ({ default: m.Other })));
const Report = lazy(() => import('./pages/Report').then((m) => ({ default: m.Report })));
const Sources = lazy(() => import('./pages/Sources').then((m) => ({ default: m.Sources })));

/** If a part of the site cannot be fetched or drawn, say so and offer a way on, instead of an empty screen. */
class Safe extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() {
    if (!this.state.broken) return this.props.children;
    return <main className="page" role="alert"><h1>This page did not load.</h1><p>Check your connection, then try again.</p><p><button type="button" className="button" onClick={() => location.reload()}>Try again</button></p></main>;
  }
}

const pageOf = (hash: string) => (/^#\/(report|sources|other|barangay\/)/.test(hash) ? hash : 'story');

export function App() {
  const [page, setPage] = useState(() => pageOf(location.hash));
  useEffect(() => {
    const change = () => setPage(pageOf(location.hash));
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [page]);
  if (page === 'story') return <Safe><Story /></Safe>;
  return (
    <Safe key={page}><Suspense fallback={null}>
      {page === '#/sources' ? <Sources /> : page === '#/other' ? <Other /> : page === '#/report' ? <Report /> : <Barangay psgc={page.slice('#/barangay/'.length)} />}
    </Suspense></Safe>
  );
}
