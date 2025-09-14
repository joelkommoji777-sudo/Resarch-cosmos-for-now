import { useState, useRef, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, Code, ChevronDown, User, Mail, MapPin, TrendingUp } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { authApi, ResumeData } from "@/lib/api";

export default function Profile() {
  const [experienceOpen, setExperienceOpen] = useState(true);
  const [educationOpen, setEducationOpen] = useState(true);
  const [skillsOpen, setSkillsOpen] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [loading, setLoading] = useState(false);
  const backupRef = useRef<any>(null);
  const auth = useAuth();

  // Load user data on mount
  useEffect(() => {
    console.log('👤 Profile page - User data:', auth.user);
    if (auth.user) {
      setProfileInfo({
        name: auth.user.name || "User",
        title: "Research Student",
        email: auth.user.email || "",
        location: "Location not specified",
        interests: auth.user.interests || [],
      });
      
      // Load resume data if available
      if (auth.user.resume) {
        console.log('📄 Profile page - Resume data found:', auth.user.resume);
        setResumeData(auth.user.resume);
      } else {
        console.log('ℹ️ Profile page - No resume data found');
      }
    }
  }, [auth.user]);

  const [profileInfo, setProfileInfo] = useState({
    name: "User",
    title: "Research Student",
    email: "",
    location: "Location not specified",
    interests: [],
  });

  const [experiences, setExperiences] = useState<any[]>([]);
  const [education, setEducation] = useState<any[]>([]);
  const [skills, setSkills] = useState<any[]>([]);

  // Update data when resume data changes
  useEffect(() => {
    if (resumeData) {
      // Convert resume data to display format
      setExperiences(resumeData.experience || []);
      setEducation(resumeData.education || []);
      
      // Convert skills object to array format
      const skillsArray: any[] = [];
      if (resumeData.skills) {
        Object.entries(resumeData.skills).forEach(([category, skillList]) => {
          if (Array.isArray(skillList)) {
            skillList.forEach(skill => {
              skillsArray.push({
                name: skill,
                category: category.replace('_', ' ').toUpperCase(),
                level: "Intermediate"
              });
            });
          }
        });
      }
      setSkills(skillsArray.slice(0, 20)); // Limit to 20 skills
    }
  }, [resumeData]);

  return (
    <main className="min-h-screen space-bg relative py-10">
      {/* Enhanced Cosmic Background Layers */}
      <div className="absolute inset-0 nebula-glow opacity-40"></div>
      <div className="absolute inset-0 cosmic-depth opacity-30"></div>
      <div className="absolute inset-0 nebula-band opacity-20"></div>
      <div className="absolute inset-0 cosmic-glow opacity-15"></div>
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Profile and Academic Info */}
          <div className="space-y-6">
            {/* Profile Card */}
            <Card className="shadow-lg bg-[#001D3D]/30 backdrop-blur-sm border-[#003566]/30 electric-glow">
              <CardContent className="p-6">
                <div className="text-center">
                  <div className="w-24 h-24 cosmic-gradient rounded-full flex items-center justify-center mx-auto mb-4 sky-glow">
                    <span className="text-2xl font-bold text-white">JK</span>
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">{profileInfo.name}</h2>
                  <p className="text-[#CAF0F8] mb-4">{profileInfo.title}</p>
                  
                  <div className="space-y-2 text-sm text-[#90E0EF]">
                    <div className="flex items-center justify-center gap-2">
                      <Mail className="w-4 h-4" />
                      <span>{profileInfo.email}</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>{profileInfo.location}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Research Interests */}
            <Card className="shadow-lg bg-[#001D3D]/30 backdrop-blur-sm border-[#003566]/30 cyan-glow">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Research Interests</h3>
                <div className="flex flex-wrap gap-2">
                  {profileInfo.interests.map((interest, index) => (
                    <Badge key={index} variant="secondary" className="text-xs bg-[#0077B6]/20 text-[#00B4D8] border-[#0077B6]/30">
                      {interest}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Debug Info */}
            <Card className="shadow-lg bg-[#001D3D]/30 backdrop-blur-sm border-[#003566]/30">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Debug Info</h3>
                <div className="space-y-2 text-sm">
                  <div className="text-[#CAF0F8]">
                    <strong>User ID:</strong> {auth.user?.id || 'Not available'}
                  </div>
                  <div className="text-[#CAF0F8]">
                    <strong>Has Resume Data:</strong> {resumeData ? 'Yes' : 'No'}
                  </div>
                  <div className="text-[#CAF0F8]">
                    <strong>Resume Data Keys:</strong> {resumeData ? Object.keys(resumeData).join(', ') : 'None'}
                  </div>
                  <div className="text-[#CAF0F8]">
                    <strong>Experience Count:</strong> {resumeData?.experience?.length || 0}
                  </div>
                  <div className="text-[#CAF0F8]">
                    <strong>Education Count:</strong> {resumeData?.education?.length || 0}
                  </div>
                  <button
                    onClick={() => {
                      console.log('🔍 Full user data:', auth.user);
                      console.log('📄 Full resume data:', resumeData);
                    }}
                    className="mt-2 px-3 py-1 bg-[#0077B6] text-white rounded text-xs hover:bg-[#00B4D8]"
                  >
                    Log Debug Info to Console
                  </button>
                </div>
              </CardContent>
            </Card>

          </div>

          {/* Right Column - Experience, Education, Skills */}
          <div className="lg:col-span-2 space-y-6">

            {/* Experience Section */}
            <Card className="shadow-lg bg-[#001D3D]/30 backdrop-blur-sm border-[#003566]/30 sky-glow">
              <Collapsible
                open={experienceOpen}
                onOpenChange={setExperienceOpen}
              >
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover:bg-[#000814]/30 transition-colors rounded-t-xl flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-white">
                      <User className="w-5 h-5 text-[#00B4D8]" />
                      <span>Experience</span>
                      <TrendingUp className="w-4 h-4 text-[#90E0EF]" />
                    </CardTitle>
                    <ChevronDown
                      className={
                        experienceOpen
                          ? "w-5 h-5 rotate-180 transition-transform text-[#CAF0F8]"
                          : "w-5 h-5 transition-transform text-[#CAF0F8]"
                      }
                    />
                  </CardHeader>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <CardContent className="space-y-6">
                    {experiences.length === 0 ? (
                      <p className="text-[#CAF0F8] text-center py-4">No experience data available</p>
                    ) : (
                      experiences.map((exp, idx) => (
                        <div
                          key={idx}
                          className="border-l-2 border-[#0077B6] pl-6 pb-6 last:pb-0 relative"
                        >
                          <div className="absolute -left-2 top-0 h-3 w-3 rounded-full bg-[#0077B6]" />
                          <div className="space-y-2">
                            <h4 className="text-lg font-semibold text-white">
                              {exp.title}
                            </h4>
                            <p className="text-[#00B4D8] font-medium">
                              {exp.company}
                            </p>
                            <p className="text-sm text-[#90E0EF]">
                              {exp.start_date} - {exp.end_date}
                            </p>
                            {exp.location && (
                              <p className="text-sm text-[#90E0EF]">
                                {exp.location}
                              </p>
                            )}
                            {exp.description && Array.isArray(exp.description) && (
                              <ul className="mt-2 list-disc pl-5 text-sm text-[#CAF0F8]">
                                {exp.description.map((desc, i) => (
                                  <li key={i}>{desc}</li>
                                ))}
                              </ul>
                            )}
                            {exp.technologies && exp.technologies.length > 0 && (
                              <div className="mt-2">
                                <span className="text-sm text-[#00B4D8] font-medium">Technologies: </span>
                                <span className="text-sm text-[#CAF0F8]">
                                  {exp.technologies.join(", ")}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </CollapsibleContent>
              </Collapsible>
            </Card>

            {/* Education Section */}
            <Card className="shadow-lg bg-[#001D3D]/30 backdrop-blur-sm border-[#003566]/30 electric-glow">
              <Collapsible open={educationOpen} onOpenChange={setEducationOpen}>
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover:bg-[#000814]/30 transition-colors rounded-t-xl flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-white">
                      <BookOpen className="w-5 h-5 text-[#00B4D8]" />
                      <span>Education</span>
                      <ChevronDown className="w-4 h-4 text-[#90E0EF]" />
                    </CardTitle>
                    <ChevronDown
                      className={
                        educationOpen
                          ? "w-5 h-5 rotate-180 transition-transform text-[#CAF0F8]"
                          : "w-5 h-5 transition-transform text-[#CAF0F8]"
                      }
                    />
                  </CardHeader>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <CardContent className="space-y-6">
                    {education.length === 0 ? (
                      <p className="text-[#CAF0F8] text-center py-4">No education data available</p>
                    ) : (
                      education.map((edu, index) => (
                        <div
                          key={index}
                          className="border-l-2 border-[#00B4D8] pl-6 pb-6 last:pb-0 relative"
                        >
                          <div className="absolute -left-2 top-0 h-3 w-3 rounded-full bg-[#00B4D8]" />
                          <div className="space-y-2">
                            <h4 className="text-lg font-semibold text-white">
                              {edu.degree}
                            </h4>
                            <p className="text-[#00B4D8] font-medium">
                              {edu.school}
                            </p>
                            <p className="text-sm text-[#90E0EF]">
                              {edu.start_date} - {edu.end_date}
                            </p>
                            {edu.location && (
                              <p className="text-sm text-[#90E0EF]">
                                {edu.location}
                              </p>
                            )}
                            {edu.gpa && (
                              <p className="text-sm text-[#90E0EF]">
                                GPA: {edu.gpa}
                              </p>
                            )}
                            {edu.relevant_coursework && edu.relevant_coursework.length > 0 && (
                              <div className="mt-2">
                                <span className="text-sm text-[#00B4D8] font-medium">Relevant Coursework: </span>
                                <span className="text-sm text-[#CAF0F8]">
                                  {edu.relevant_coursework.join(", ")}
                                </span>
                              </div>
                            )}
                            {edu.thesis && (
                              <p className="text-sm text-[#CAF0F8]">
                                <span className="text-[#00B4D8] font-medium">Thesis: </span>
                                {edu.thesis}
                              </p>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </CollapsibleContent>
              </Collapsible>
            </Card>

            {/* Skills & Expertise Section */}
            <Card className="shadow-lg bg-[#001D3D]/30 backdrop-blur-sm border-[#003566]/30 cyan-glow">
              <Collapsible open={skillsOpen} onOpenChange={setSkillsOpen}>
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover:bg-[#000814]/30 transition-colors rounded-t-xl flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-white">
                      <Code className="w-5 h-5 text-[#00B4D8]" />
                      <span>Skills & Expertise</span>
                      <ChevronDown className="w-4 h-4 text-[#90E0EF]" />
                    </CardTitle>
                    <ChevronDown
                      className={
                        skillsOpen
                          ? "w-5 h-5 rotate-180 transition-transform text-[#CAF0F8]"
                          : "w-5 h-5 transition-transform text-[#CAF0F8]"
                      }
                    />
                  </CardHeader>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <CardContent>
                    {skills.length === 0 ? (
                      <p className="text-[#CAF0F8] text-center py-4">No skills data available</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {skills.map((skill, index) => (
                          <div key={index} className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-sm font-medium text-white">
                                {skill.name}
                              </span>
                              <Badge
                                variant="secondary"
                                className="text-xs bg-[#0077B6]/20 text-[#00B4D8] border-[#0077B6]/30"
                              >
                                {skill.level}
                              </Badge>
                            </div>

                            <div className="w-full bg-[#000814] rounded-full h-2">
                              <div className="h-2 rounded-full bg-[#90E0EF] w-3/5" />
                            </div>

                            <span className="text-xs text-[#90E0EF]">
                              {skill.category}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </CollapsibleContent>
              </Collapsible>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
