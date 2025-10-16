import { motion } from "framer-motion";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { ArrowLeft, Download, TrendingUp, Target, Clock, Award } from "lucide-react";
import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { getUserProfile } from "@/firebase/firebase";

interface StudentData {
  id: string;
  name: string;
  email: string;
  totalTests: number;
  avgScore: number;
  lastActive: string;
  status: "active" | "inactive";
  testsCompleted: number;
  testsUpcoming: number;
  joinDate: string;
}

interface TestResult {
  testName: string;
  score: number;
  date: string;
  duration: number;
  category: string;
}

export default function StudentAnalyticsAdmin() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [student, setStudent] = useState<StudentData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadStudent = async () => {
      setIsLoading(true);
      try {
        const stateStudent = location.state?.student;
        if (stateStudent) {
          setStudent(stateStudent);
        } else if (id) {
          const data = await getUserProfile(id);
          if (data) {
            setStudent({
              id: id,
              name: data.name || "Unknown",
              email: data.email || "N/A",
              totalTests: data.totalTests || 0,
              avgScore: data.avgScore || 0,
              lastActive: data.lastActive || "Never",
              status: "active",
              testsCompleted: data.testsCompleted || 0,
              testsUpcoming: data.testsUpcoming || 0,
              joinDate: data.created_at 
                ? new Date(data.created_at.seconds ? data.created_at.seconds * 1000 : data.created_at).toLocaleDateString()
                : new Date().toLocaleDateString(),
            });
          }
        }
      } catch (err) {
        console.error("Error loading student:", err);
        toast.error("Failed to load student analytics");
      } finally {
        setIsLoading(false);
      }
    };

    loadStudent();
  }, [id, location.state]);

  const scoreHistory: any[] = [];
  const categoryPerformance: any[] = [];
  const testResults: TestResult[] = [];

  const stats = [
    { icon: Award, label: "Average Score", value: `${student?.avgScore || 0}%`, change: "-", color: "text-primary" },
    { icon: TrendingUp, label: "Tests Completed", value: `${student?.testsCompleted || 0}`, change: `of ${student?.totalTests || 0}`, color: "text-accent" },
    { icon: Target, label: "Status", value: student?.status === "active" ? "Active" : "Inactive", change: "-", color: "text-secondary" },
    { icon: Clock, label: "Last Active", value: student?.lastActive || "-", change: "-", color: "text-primary" },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-8">
        <GlassCard className="p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading analytics...</p>
          </div>
        </GlassCard>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-8">
        <GlassCard className="p-8 max-w-md">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">Student not found</p>
            <Button onClick={() => navigate("/admin/student-management")} className="glass">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Management
            </Button>
          </div>
        </GlassCard>
      </div>
    );
  }

  const handleExportAnalytics = () => {
    const analyticsData = {
      student: student,
      scoreHistory: scoreHistory,
      categoryPerformance: categoryPerformance,
      testResults: testResults,
      exportedAt: new Date().toISOString(),
    };
    const dataStr = JSON.stringify(analyticsData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${student.name}_analytics.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Analytics exported successfully");
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              onClick={() => navigate("/admin/student-management")} 
              className="glass"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-4xl font-bold text-gradient mb-2">Student Analytics</h1>
              <p className="text-muted-foreground">Detailed performance analysis for {student.name}</p>
            </div>
          </div>
          <Button 
            onClick={handleExportAnalytics}
            variant="outline" 
            className="glass"
          >
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <GlassCard className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-xl glass ${stat.color}`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                  <Badge variant="secondary" className="glass text-xs">
                    {stat.change}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* Score Trend */}
        {scoreHistory.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <GlassCard className="p-6 mb-8">
              <h2 className="text-2xl font-bold text-gradient mb-6">Score Trend</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={scoreHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="date" stroke="rgba(255,255,255,0.5)" />
                  <YAxis stroke="rgba(255,255,255,0.5)" domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "rgba(0,0,0,0.8)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "8px" }}
                    labelStyle={{ color: "#fff" }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2} dot={{ fill: "#6366f1" }} name="Student Score" />
                  <Line type="monotone" dataKey="avgClass" stroke="#ec4899" strokeWidth={2} dot={{ fill: "#ec4899" }} name="Class Average" />
                </LineChart>
              </ResponsiveContainer>
            </GlassCard>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <GlassCard className="p-6 mb-8">
              <h2 className="text-2xl font-bold text-gradient mb-6">Score Trend</h2>
              <div className="flex items-center justify-center h-[300px]">
                <p className="text-muted-foreground">No test data available yet</p>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* Category Performance */}
        {categoryPerformance.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <GlassCard className="p-6">
                <h2 className="text-2xl font-bold text-gradient mb-6">Category Performance</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={categoryPerformance}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.name}: ${entry.value}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {categoryPerformance.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: "rgba(0,0,0,0.8)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "8px" }}
                      labelStyle={{ color: "#fff" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </GlassCard>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <GlassCard className="p-6">
                <h2 className="text-2xl font-bold text-gradient mb-6">Subject Breakdown</h2>
                <div className="space-y-4">
                  {categoryPerformance.map((category, index) => (
                    <div key={index}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">{category.name}</span>
                        <Badge variant="secondary" className="glass">
                          {category.value}%
                        </Badge>
                      </div>
                      <Progress value={category.value} className="h-2" />
                    </div>
                  ))}
                </div>
              </GlassCard>
            </motion.div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-8"
          >
            <GlassCard className="p-6">
              <h2 className="text-2xl font-bold text-gradient mb-6">Category Performance</h2>
              <div className="flex items-center justify-center h-[200px]">
                <p className="text-muted-foreground">No category performance data available yet</p>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* Recent Test Results */}
        {testResults.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <GlassCard className="p-6">
              <h2 className="text-2xl font-bold text-gradient mb-6">Recent Test Results</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left p-4 font-medium text-muted-foreground">Test Name</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Category</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Score</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Duration</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {testResults.map((result, index) => (
                      <motion.tr
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + index * 0.05 }}
                        className="border-b border-white/5 hover:bg-white/5 transition-colors"
                      >
                        <td className="p-4 font-medium">{result.testName}</td>
                        <td className="p-4">
                          <Badge variant="secondary" className="glass">
                            {result.category}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <span className="font-bold">{result.score}%</span>
                            <Badge
                              variant="secondary"
                              className={
                                result.score >= 85
                                  ? "bg-green-500/20 text-green-400"
                                  : result.score >= 70
                                  ? "bg-yellow-500/20 text-yellow-400"
                                  : "bg-red-500/20 text-red-400"
                              }
                            >
                              {result.score >= 85 ? "Excellent" : result.score >= 70 ? "Good" : "Fair"}
                            </Badge>
                          </div>
                        </td>
                        <td className="p-4 text-sm">{result.duration} min</td>
                        <td className="p-4 text-sm text-muted-foreground">{result.date}</td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <GlassCard className="p-6">
              <h2 className="text-2xl font-bold text-gradient mb-6">Recent Test Results</h2>
              <div className="flex items-center justify-center h-[200px]">
                <p className="text-muted-foreground">No test results available yet</p>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </motion.div>

      {/* Background Effects */}
      <div className="fixed top-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none animate-float" />
      <div className="fixed bottom-1/4 left-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none animate-float" style={{ animationDelay: "2s" }} />
    </div>
  );
}
