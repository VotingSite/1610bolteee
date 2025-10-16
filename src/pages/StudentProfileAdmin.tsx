import { motion } from "framer-motion";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Mail, Phone, MapPin, Calendar, Award, Trophy, ArrowLeft, Download, Send } from "lucide-react";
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
  phone?: string;
  location?: string;
  bio?: string;
}

export default function StudentProfileAdmin() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [student, setStudent] = useState<StudentData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadStudent = async () => {
      setIsLoading(true);
      try {
        // Get student from navigation state or fetch from database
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
              phone: data.phone || "",
              location: data.location || "",
              bio: data.bio || "",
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
        toast.error("Failed to load student profile");
      } finally {
        setIsLoading(false);
      }
    };

    loadStudent();
  }, [id, location.state]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-8">
        <GlassCard className="p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading student profile...</p>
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
            <p className="text-muted-foreground mb-4">Student profile not found</p>
            <Button onClick={() => navigate("/admin/student-management")} className="glass">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Management
            </Button>
          </div>
        </GlassCard>
      </div>
    );
  }

  const stats = [
    { icon: Trophy, label: "Tests Completed", value: student.testsCompleted.toString(), color: "text-primary" },
    { icon: Award, label: "Average Score", value: `${student.avgScore}%`, color: "text-accent" },
    { icon: Calendar, label: "Member Since", value: student.joinDate, color: "text-secondary" },
  ];

  const handleSendMessage = () => {
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 1500)),
      {
        loading: `Sending message to ${student.name}...`,
        success: `Message sent to ${student.name}!`,
        error: "Failed to send message",
      }
    );
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify(student, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${student.name}_profile.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Student data exported successfully");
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
              <h1 className="text-4xl font-bold text-gradient mb-2">Student Profile</h1>
              <p className="text-muted-foreground">View and manage student information</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button 
              onClick={handleExportData}
              variant="outline" 
              className="glass"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Data
            </Button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <GlassCard className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl glass ${stat.color}`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>

        {/* Profile Card */}
        <GlassCard className="p-8">
          {/* Header Section */}
          <div className="flex items-start gap-8 mb-8 pb-8 border-b border-white/10">
            <div className="relative">
              <Avatar className="w-32 h-32 border-4 border-white/20">
                <AvatarImage src="/placeholder.svg" />
                <AvatarFallback className="text-2xl font-bold bg-gradient-to-br from-primary to-accent text-white">
                  {student.name.split(" ").map((n) => n[0]).join("").toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>

            <div className="flex-1">
              <h2 className="text-3xl font-bold mb-2">{student.name}</h2>
              <Badge 
                variant={student.status === "active" ? "default" : "secondary"}
                className={student.status === "active" ? "mb-4 glow" : "mb-4"}
              >
                {student.status}
              </Badge>
              <p className="text-muted-foreground">{student.bio || "No bio provided"}</p>
            </div>

            <Button 
              onClick={handleSendMessage}
              className="glass hover:glow"
            >
              <Send className="w-4 h-4 mr-2" />
              Send Message
            </Button>
          </div>

          {/* Profile Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-muted-foreground">
                <Mail className="w-4 h-4" />
                Email
              </Label>
              <Input
                value={student.email}
                disabled
                className="glass"
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-muted-foreground">
                <Phone className="w-4 h-4" />
                Phone
              </Label>
              <Input
                value={student.phone || "Not provided"}
                disabled
                className="glass"
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-4 h-4" />
                Location
              </Label>
              <Input
                value={student.location || "Not provided"}
                disabled
                className="glass"
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-4 h-4" />
                Join Date
              </Label>
              <Input
                value={student.joinDate}
                disabled
                className="glass"
              />
            </div>
          </div>

          {/* Test Performance */}
          <div className="space-y-6 border-t border-white/10 pt-8">
            <h3 className="text-xl font-bold text-gradient">Test Performance</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Average Score</span>
                  <Badge
                    variant="secondary"
                    className={
                      student.avgScore >= 85
                        ? "bg-green-500/20 text-green-400"
                        : student.avgScore >= 70
                        ? "bg-yellow-500/20 text-yellow-400"
                        : "bg-red-500/20 text-red-400"
                    }
                  >
                    {student.avgScore >= 85 ? "Excellent" : student.avgScore >= 70 ? "Good" : "Fair"}
                  </Badge>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-bold">{student.avgScore}%</span>
                  <Progress value={student.avgScore} className="h-2 flex-1" />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Last Active</span>
                  <Badge variant="outline" className="glass">
                    {student.lastActive}
                  </Badge>
                </div>
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Tests Completed</p>
                    <p className="text-2xl font-bold">{student.testsCompleted}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Upcoming</p>
                    <p className="text-2xl font-bold">{student.testsUpcoming}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Total</p>
                    <p className="text-2xl font-bold">{student.totalTests}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </GlassCard>
      </motion.div>

      {/* Background Effects */}
      <div className="fixed top-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none animate-float" />
      <div className="fixed bottom-1/4 left-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none animate-float" style={{ animationDelay: "2s" }} />
    </div>
  );
}
