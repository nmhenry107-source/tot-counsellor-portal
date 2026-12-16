import Sidebar from './Sidebar'

export default function Layout({ children }) {
  return (
    <div className="flex h-full" style={{ background: '#faf6f0' }}>
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        {/* Top bar with logo */}
        <div
          className="flex items-center justify-end px-8 py-3 border-b"
          style={{ borderColor: '#e8e3dd', background: '#faf6f0', position: 'sticky', top: 0, zIndex: 10 }}
        >
          <img
            src={`${import.meta.env.BASE_URL}tot-logo-sofa.webp`}
            alt="Tea of Therapy"
            style={{ height: 44, width: 'auto', objectFit: 'contain' }}
            onError={e => { e.target.style.display = 'none' }}
          />
        </div>
        <div className="max-w-6xl mx-auto px-8 py-8">
          {children}
        </div>
      </main>
    </div>
  )
}
