export default function FeatureList() {
  const features = [
    "User Authentication (Admin & Employee Login)",
    "Role-based Dashboards",
    "Secure API Integration Layer",
    "Protected Routes with Session Management"
  ]

  return (
    <section className="feature-cards">
      <h2>Features Built</h2>
      <ul>
        {features.map((feature, index) => (
          <li key={index}>{feature}</li>
        ))}
      </ul>
    </section>
  )
}
