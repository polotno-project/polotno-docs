import React from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, ArrowUpRight, LogOut, Plus } from 'lucide-react';
import { Button, SearchInput, Spinner } from 'polotno/primitives';
import { jsonToImageBlob } from '@polotno/image-export';
import 'polotno/ui.css';
import 'polotno/themes/carbon.css';
import { blankProject, hills, ink, mark, paper } from './campaigns';
import { key, listProjects, saveProject } from './storage';
import { Editor } from './editor';
import './studio.css';

const people = [
  { name: 'Maya Chen', initials: 'MC', role: 'Designer', color: '#cef0da', access: 'Create projects, edit and upload assets' },
  { name: 'Jonah Reed', initials: 'JR', role: 'Reviewer', color: '#ffdcbd', access: 'View projects and download artwork' },
];
const sessionKey = 'northline-session';

function Logo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: ink, fontSize: 22, letterSpacing: '-0.05em', fontWeight: 700 }}>
      <img src={mark} alt="" width="38" />Northline
    </div>
  );
}

function Avatar({ person }) {
  return <span style={{ display: 'grid', placeItems: 'center', width: 36, height: 36, borderRadius: '50%',
    background: person.color, color: ink, fontWeight: 600, flexShrink: 0 }}>{person.initials}</span>;
}

function SignIn({ onChoose }) {
  return (
    <main className="welcome">
      <section style={{ width: 'min(395px, 90%)', margin: 'auto', padding: '24px 0' }}>
        <Logo />
        <h1 style={{ margin: 'clamp(28px, 6vh, 66px) 0 8px' }}>Brand studio</h1>
        <p style={{ margin: '0 0 24px' }}>Choose a demo profile to sign in.</p>
        {people.map((person) => (
          <Button key={person.name} variant="outline" onClick={() => onChoose(person)}
            style={{ width: '100%', padding: 18, gap: 14, justifyContent: 'start', height: 'auto', textAlign: 'left', marginBottom: 12, whiteSpace: 'normal' }}>
            <Avatar person={person} />
            <span>
              <strong style={{ fontSize: 16 }}>{person.name}</strong> · {person.role}
              <span style={{ display: 'block', marginTop: 4, fontWeight: 400, fontSize: 13, color: 'var(--muted-foreground)' }}>{person.access}</span>
            </span>
            <ArrowRight style={{ marginLeft: 'auto' }} />
          </Button>
        ))}
        <p style={{ margin: '16px 0 0', fontSize: 13, lineHeight: 1.6 }}>
          Sign-in is simulated. Both profiles share the same projects and uploads on this browser.
        </p>
      </section>
      <aside className="poster" style={{ background: paper, color: ink }} aria-hidden="true">
        <img src={hills.src} alt="" style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 50%' }} />
        <div style={{ position: 'relative', padding: '8%', display: 'flex', justifyContent: 'space-between', font: '500 13px var(--pn-font-mono)' }}>
          <span>TRAIL SERIES</span><span>01 / 03</span>
        </div>
        <div style={{ position: 'relative', marginLeft: '7%', fontSize: 'min(5.75vw, 9.5vh)', letterSpacing: '-0.06em', fontWeight: 700, lineHeight: 0.94 }}>
          Take the<br />high route.
        </div>
      </aside>
    </main>
  );
}

function Preview({ design }) {
  const [src, setSrc] = React.useState('');
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => {
    let url;
    let active = true;
    jsonToImageBlob(design, { key, pixelRatio: 640 / Math.max(design.width, design.height) })
      .then((blob) => {
        if (active) {
          url = URL.createObjectURL(blob);
          setSrc(url);
        }
      })
      .catch((err) => {
        console.error(err);
        setFailed(true);
      });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [design]);
  return (
    <span style={{ display: 'grid', width: '100%', aspectRatio: '1', gridTemplateRows: 'minmax(0, 1fr)', background: 'var(--muted)', placeItems: 'center', padding: '6%' }}>
      {src ? <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', minHeight: 0 }} />
        : failed ? 'Preview unavailable' : <Spinner />}
    </span>
  );
}

function Projects({ person, account, open }) {
  const [projects, setProjects] = React.useState([]);
  const [search, setSearch] = React.useState('');
  const [error, setError] = React.useState('');
  React.useEffect(() => {
    listProjects().then(setProjects).catch((err) => {
      console.error(err);
      setError('Could not load projects. Enable browser storage and reload.');
    });
  }, []);

  async function create() {
    const project = blankProject();
    try {
      await saveProject(project);
      open(project);
    } catch (err) {
      console.error(err);
      setError('Could not create the project. Check browser storage and try again.');
    }
  }

  const matches = projects.filter((project) => project.name.toLowerCase().includes(search.trim().toLowerCase()));
  return (
    <main>
      <header className="bar">
        <Logo />
        <span className="wide" style={{ fontSize: 14 }}> / Brand studio</span>
        <span style={{ flex: 1 }} />
        {account()}
      </header>
      <section style={{ maxWidth: 1160, margin: 'auto', padding: 'clamp(24px, 6vh, 64px) 4%' }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap', marginBottom: 24 }}>
          <h1 style={{ flex: 1, margin: 0 }}>Projects</h1>
          <div className="search">
            <SearchInput placeholder="Search projects" onChange={(e) => setSearch(e.target.value)} />
          </div>
          {person.role === 'Designer' && <Button onClick={create}><Plus />New project</Button>}
        </div>
        {error && <p role="alert">{error}</p>}
        {!matches.length && search && <p>No projects match your search.</p>}
        <div style={{ display: 'grid', gap: 22, gridTemplateColumns: 'repeat(auto-fill, minmax(min(250px, 100%), 1fr))' }}>
          {matches.map((project) => (
            <Button key={project.id} variant="outline" onClick={() => open(project)}
              style={{ display: 'flex', justifyContent: 'start', flexDirection: 'column', padding: 0, height: 'auto', gap: 0 }}>
              <Preview design={project.design} />
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', textAlign: 'left', padding: 16 }}>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{ fontSize: 16, display: 'block', textOverflow: 'ellipsis', overflow: 'hidden' }}>{project.name}</strong>
                  <span style={{ display: 'block', marginTop: 4, color: 'var(--muted-foreground)', fontSize: 13, fontWeight: 400 }}>
                    {project.design.width} × {project.design.height} px · {project.modified ? 'Saved locally' : 'Sample'}
                  </span>
                </span>
                <ArrowUpRight />
              </span>
            </Button>
          ))}
        </div>
      </section>
    </main>
  );
}

function App() {
  const [person, setPerson] = React.useState();
  const [project, setProject] = React.useState();
  const [error, setError] = React.useState(false);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function restore() {
      const session = JSON.parse(sessionStorage.getItem(sessionKey));
      const profile = people.find((item) => item.name === session?.name);
      if (profile && session.project) {
        const projects = await listProjects();
        setProject(projects.find((item) => item.id === session.project));
      }
      setPerson(profile);
    }
    restore().catch((err) => {
      console.error(err);
      setError(true);
    }).finally(() => setLoading(false));
  }, []);

  function navigate(profile, next) {
    try {
      if (profile) sessionStorage.setItem(sessionKey, JSON.stringify({ name: profile.name, project: next?.id }));
      else sessionStorage.removeItem(sessionKey);
      setPerson(profile);
      setProject(next);
    } catch (err) {
      console.error(err);
      setError(true);
    }
  }

  if (loading) return <Spinner />;
  if (error) return <p role="alert">Could not access the demo session. Enable browser storage and reload.</p>;
  if (!person) return <SignIn onChoose={navigate} />;
  const account = (disabled) => (
    <>
      <span className="wide"><Avatar person={person} /></span>
      <span className={project ? 'wide' : ''} style={{ fontSize: 13, lineHeight: 1.4, whiteSpace: 'nowrap' }}>
        <b>{person.name}</b><br />{person.role}
      </span>
      <Button variant="ghost" aria-label="Sign out" title="Sign out" disabled={disabled} onClick={() => navigate()}>
        <LogOut /><span className="wide">Sign out</span>
      </Button>
    </>
  );
  return project
    ? <Editor project={project} canEdit={person.role === 'Designer'} back={() => navigate(person)} account={account} />
    : <Projects person={person} account={account} open={(next) => navigate(person, next)} />;
}

createRoot(document.getElementById('root')).render(<App />);
