export default function RolesPage() {
    const roles = [
        "Software Developer",
        "Data Analyst",
        "MBA / Management",
        "Marketing",
        "HR",
    ];

    return (
        <main className="min-h-screen bg-slate-950 text-white px-6 py-20">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-4xl font-bold mb-10">
                    Select Your Target Role
                </h1>

                <div className="grid md:grid-cols-3 gap-8">
                    {roles.map((role) => (
                        <a
                            key={role}
                            href={`/topics?role=${encodeURIComponent(role)}`}
                            className="bg-slate-900 p-8 rounded-2xl border border-slate-800 hover:border-blue-500 transition"
                        >
                            <h3 className="text-xl font-semibold">{role}</h3>
                        </a>
                    ))}
                </div>
            </div>
        </main>
    );
}
