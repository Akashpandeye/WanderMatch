export default function TripDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="pt-24 pb-32 px-6 max-w-7xl mx-auto">
      <h1 className="text-4xl font-headline font-extrabold mb-8">Trip Details: {params.id}</h1>
      {/* Trip Details will go here */}
    </div>
  )
}
