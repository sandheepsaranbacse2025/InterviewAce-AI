export interface User {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  is_verified: boolean;
  is_admin: boolean;
  current_streak: number;
  longest_streak: number;
  created_at: string;
}

export interface DashboardStats {
  total_points: number;
  coding_points: number;
  interview_points: number;
  aptitude_points: number;
  problems_solved: number;
  interviews_completed: number;
  current_streak: number;
  longest_streak: number;
  global_rank: number | null;
  skill_breakdown: Record<string, number>;
}

export interface ResumeAnalysis {
  id: string;
  file_name: string;
  ats_score: number;
  detected_skills: string[];
  missing_skills: string[];
  suggestions: string[];
  created_at: string;
}

export interface CodingProblemListItem {
  id: string;
  title: string;
  slug: string;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  company_tags: string[];
}

export interface CodingProblem extends CodingProblemListItem {
  description: string;
  starter_code: string | null;
  sample_input: string | null;
  sample_output: string | null;
  time_limit_minutes: number;
}

export interface Submission {
  id: string;
  problem_id: string;
  status: string;
  passed_tests: number;
  total_tests: number;
  runtime_ms: number | null;
  submitted_at: string;
}

export interface CompanyQuestion {
  id: string;
  company: string;
  question: string;
  category: string;
  difficulty: string;
  tips: string | null;
}

export interface InterviewChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface InterviewFeedback {
  session_id: string;
  communication_score: number;
  confidence_score: number;
  technical_score: number;
  overall_feedback: string;
}

export interface AptitudeQuestion {
  id: string;
  category: "quantitative" | "logical" | "verbal";
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  full_name: string;
  avatar_url: string | null;
  total_points: number;
}

export interface AdminStats {
  total_users: number;
  total_submissions: number;
  total_interviews: number;
  total_resumes: number;
  active_today: number;
}
