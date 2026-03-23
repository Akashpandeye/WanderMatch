export default function ProfilePage({ params }: { params: { id: string } }) {
  return (
    <div className="pt-24 pb-32 px-6 max-w-4xl mx-auto">
      <h1 className="text-4xl font-headline font-extrabold mb-8">Profile: {params.id}</h1>
      {/* Profile Details will go here */}
    </div>
  )
}
