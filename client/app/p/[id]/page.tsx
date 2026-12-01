import { WorkspacePage } from './_components/WorkspacePage'

type ProjectPageProps = {
  params: Promise<{ id: string }>
}

const ProjectPage = async ({ params }: ProjectPageProps) => {
  const { id } = await params
  return <WorkspacePage projectId={id} />
}

export default ProjectPage
