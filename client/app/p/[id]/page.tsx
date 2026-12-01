type ProjectPageProps = {
  params: Promise<{ id: string }>
}

const ProjectPage = async ({ params }: ProjectPageProps) => {
  const { id } = await params

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        fontFamily: 'ui-sans-serif, system-ui, sans-serif',
        padding: 24,
      }}
    >
      <p style={{ margin: 0 }}>项目 {id}</p>
    </main>
  )
}

export default ProjectPage
