import { ArrowUpRight, BookOpen, Copy, Plus, X } from 'lucide-react'
import { safeLink, type Row } from './data'
import { prioritySources, type SchoolProfile } from './school'
import { topicResourceRoutes, type ResourceRoute } from './topic-resources'

export function TopicResources({
  topic,
  profile,
  resources,
  onClose,
  onSave,
  onEdit,
  onMessage
}: {
  topic: Row
  profile: SchoolProfile | null
  resources: Row[]
  onClose: () => void
  onSave: (preset: Record<string, string>) => void
  onEdit: (row: Row) => void
  onMessage: (message: string) => void
}) {
  const saved = resources.filter((resource) => resource.topic === topic.id)
  const suggestions = topicResourceRoutes(topic, profile)
  async function copy(route: ResourceRoute) {
    try {
      await navigator.clipboard.writeText(route.terms.join('\n'))
      onMessage('Copied the suggested search terms.')
    } catch {
      onMessage('Select the search terms in the guide and copy them manually.')
    }
  }
  return (
    <div className="overlay">
      <section
        className="modal resource-guide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="resource-guide-title"
        onKeyDown={(event) => {
          if (event.key === 'Escape') onClose()
        }}
      >
        <header>
          <div>
            <small>
              {topic.subject} · {profile ? 'Study block ' : 'Week '}
              {topic.week}
            </small>
            <h2 id="resource-guide-title">{topic.title}</h2>
          </div>
          <button className="icon" aria-label="Close resource guide" onClick={onClose}>
            <X size={20} />
          </button>
        </header>
        {topic.objectives && <p className="detail-line">{topic.objectives}</p>}
        <section className="guide-section">
          <h3>Your saved resource matches</h3>
          <p className="detail-line">
            Save the wording and link you find on the provider’s site so you can return to the same lesson.
          </p>
          {saved.length ? (
            <div className="records">
              {saved.map((resource) => (
                <article className="record" key={resource.id}>
                  <div>
                    <strong>{resource.provider || resource.title}</strong>
                    <p>{resource.providerTopic || 'Add the provider’s lesson or unit name.'}</p>
                    {resource.providerPath && <small>{resource.providerPath}</small>}
                    <small>
                      {resource.titleCheck === 'Checked by me'
                        ? 'Provider title checked by you' +
                          (resource.checkedAt ? ' · ' + resource.checkedAt : '')
                        : 'Provider title needs checking'}
                    </small>
                    {safeLink(resource.url) && (
                      <a className="text-btn" href={safeLink(resource.url)} target="_blank" rel="noreferrer">
                        Open saved lesson <ArrowUpRight size={13} />
                      </a>
                    )}
                  </div>
                  <button className="text-btn" onClick={() => onEdit(resource)}>
                    Edit match
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <p className="detail-line">No resource matches saved for this topic yet.</p>
          )}
          <button
            className="button secondary"
            onClick={() => onSave({ title: topic.title, subject: topic.subject, topic: topic.id })}
          >
            <Plus size={15} />
            Add an exact resource match
          </button>
        </section>
        {profile && (
          <section className="guide-section">
            <h3>Start with your curriculum source</h3>
            {prioritySources(profile)
              .filter((source) =>
                [
                  'School specification',
                  'Curriculum authority',
                  'Curriculum and assessments',
                  'Exam board'
                ].includes(source.priority)
              )
              .map((source) => (
                <div className="guide-source" key={source.title}>
                  <strong>{source.title}</strong>
                  <p>{source.reason}</p>
                  <a className="text-btn" href={source.url} target="_blank" rel="noreferrer">
                    Open curriculum source <ArrowUpRight size={13} />
                  </a>
                </div>
              ))}
          </section>
        )}
        <section className="guide-section">
          <h3>Find this topic on each provider</h3>
          <p className="detail-line">
            The routes and search terms below are suggestions. Their current wording and availability still
            need checking on the provider’s website.
          </p>
          <div className="guide-routes">
            {suggestions.map((route) => (
              <article className="guide-route" key={route.provider}>
                <header>
                  <BookOpen size={18} />
                  <h3>{route.provider}</h3>
                </header>
                <p>{route.purpose}</p>
                <small>Suggested route</small>
                <strong>{route.path}</strong>
                <small>Search terms to try</small>
                <ul>
                  {route.terms.map((term) => (
                    <li key={term}>{term}</li>
                  ))}
                </ul>
                <div className="button-row">
                  <a className="button secondary" href={route.url} target="_blank" rel="noreferrer">
                    Open provider <ArrowUpRight size={14} />
                  </a>
                  <button className="text-btn" onClick={() => void copy(route)}>
                    <Copy size={14} />
                    Copy terms
                  </button>
                  <button
                    className="text-btn"
                    onClick={() =>
                      onSave({
                        title: route.provider + ' · ' + topic.title,
                        subject: topic.subject,
                        topic: topic.id,
                        provider: route.provider,
                        providerTopic: route.terms.join('; '),
                        providerPath: route.path,
                        url: route.url,
                        titleCheck: 'Suggested search terms'
                      })
                    }
                  >
                    Save a matching lesson
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </section>
    </div>
  )
}
