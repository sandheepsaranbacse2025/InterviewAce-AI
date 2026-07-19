"""
Populate the database with demo content: coding problems + test cases,
company interview questions, aptitude questions, achievements, and a
ready-to-use admin account.

Run with:  python -m app.seed
"""
from app.core.database import Base, SessionLocal, engine
from app.core.security import hash_password
from app.models.models import (
    Achievement, AptitudeCategory, AptitudeQuestion, CodingProblem, CompanyQuestion,
    DifficultyLevel, TestCase, User, UserScore,
)

Base.metadata.create_all(bind=engine)
db = SessionLocal()

# ---------- Admin account ----------
if not db.query(User).filter(User.email == "admin@interviewace.ai").first():
    admin = User(
        full_name="Platform Admin",
        email="admin@interviewace.ai",
        hashed_password=hash_password("Admin@12345"),
        is_verified=True,
        is_admin=True,
    )
    db.add(admin)
    db.flush()
    db.add(UserScore(user_id=admin.id))
    print("Created admin user -> admin@interviewace.ai / Admin@12345")

# ---------- Coding problems ----------
if db.query(CodingProblem).count() == 0:
    problems = [
        dict(
            title="Two Sum", slug="two-sum", difficulty=DifficultyLevel.EASY, topic="arrays",
            company_tags="Amazon,Google,Meta",
            description=(
                "Given an array of integers `nums` and an integer `target`, return the indices of "
                "the two numbers that add up to target.\n\nInput: first line has space-separated integers "
                "(the array), second line has the target.\nOutput: two space-separated indices."
            ),
            starter_code=(
                "import sys\n\n"
                "def two_sum(nums, target):\n"
                "    seen = {}\n"
                "    for i, n in enumerate(nums):\n"
                "        if target - n in seen:\n"
                "            return [seen[target - n], i]\n"
                "        seen[n] = i\n"
                "    return []\n\n"
                "if __name__ == '__main__':\n"
                "    data = sys.stdin.read().split('\\n')\n"
                "    nums = list(map(int, data[0].split()))\n"
                "    target = int(data[1])\n"
                "    print(*two_sum(nums, target))\n"
            ),
            sample_input="2 7 11 15\n9", sample_output="0 1", time_limit_minutes=20,
            tests=[("2 7 11 15\n9", "0 1"), ("3 2 4\n6", "1 2")],
        ),
        dict(
            title="Valid Parentheses", slug="valid-parentheses", difficulty=DifficultyLevel.EASY,
            topic="strings", company_tags="Microsoft,Amazon",
            description="Given a string of brackets, print 'true' if valid, else 'false'.",
            starter_code=(
                "import sys\n\n"
                "def is_valid(s):\n"
                "    pairs = {')': '(', ']': '[', '}': '{'}\n"
                "    stack = []\n"
                "    for c in s:\n"
                "        if c in pairs.values():\n"
                "            stack.append(c)\n"
                "        elif c in pairs:\n"
                "            if not stack or stack.pop() != pairs[c]:\n"
                "                return False\n"
                "    return not stack\n\n"
                "if __name__ == '__main__':\n"
                "    s = sys.stdin.read().strip()\n"
                "    print('true' if is_valid(s) else 'false')\n"
            ),
            sample_input="()[]{}", sample_output="true", time_limit_minutes=15,
            tests=[("()[]{}", "true"), ("(]", "false")],
        ),
        dict(
            title="Maximum Subarray", slug="maximum-subarray", difficulty=DifficultyLevel.MEDIUM,
            topic="dynamic-programming", company_tags="Google,Netflix,Apple",
            description="Given an integer array, print the sum of the contiguous subarray with the largest sum.",
            starter_code=(
                "import sys\n\n"
                "def max_subarray(nums):\n"
                "    best = cur = nums[0]\n"
                "    for n in nums[1:]:\n"
                "        cur = max(n, cur + n)\n"
                "        best = max(best, cur)\n"
                "    return best\n\n"
                "if __name__ == '__main__':\n"
                "    nums = list(map(int, sys.stdin.read().split()))\n"
                "    print(max_subarray(nums))\n"
            ),
            sample_input="-2 1 -3 4 -1 2 1 -5 4", sample_output="6", time_limit_minutes=25,
            tests=[("-2 1 -3 4 -1 2 1 -5 4", "6"), ("1", "1")],
        ),
        dict(
            title="Binary Tree Level Order Traversal", slug="binary-tree-level-order",
            difficulty=DifficultyLevel.HARD, topic="trees", company_tags="Meta,Amazon,Zoho",
            description=(
                "Given level-order input of a binary tree (space separated, 'N' for null), print the "
                "level order traversal values in a single line."
            ),
            starter_code=(
                "import sys\n\n"
                "def solve(values):\n"
                "    return [v for v in values if v != 'N']\n\n"
                "if __name__ == '__main__':\n"
                "    values = sys.stdin.read().split()\n"
                "    print(*solve(values))\n"
            ),
            sample_input="3 9 20 N N 15 7", sample_output="3 9 20 15 7", time_limit_minutes=35,
            tests=[("3 9 20 N N 15 7", "3 9 20 15 7")],
        ),
    ]
    for p in problems:
        tests = p.pop("tests")
        problem = CodingProblem(**p)
        db.add(problem)
        db.flush()
        for input_data, expected in tests:
            db.add(TestCase(problem_id=problem.id, input_data=input_data, expected_output=expected))
    print(f"Seeded {len(problems)} coding problems.")

# ---------- Company questions ----------
if db.query(CompanyQuestion).count() == 0:
    company_qs = [
        ("Amazon", "Tell me about a time you disagreed with a leader (Leadership Principles: Have Backbone).", "hr", DifficultyLevel.MEDIUM),
        ("Amazon", "Design a scalable order-processing system for an e-commerce platform.", "technical", DifficultyLevel.HARD),
        ("Google", "How would you design Google Search's autocomplete feature?", "technical", DifficultyLevel.HARD),
        ("Google", "Tell me about a time you solved an ambiguous problem.", "hr", DifficultyLevel.MEDIUM),
        ("Microsoft", "Design a URL shortening service like bit.ly.", "technical", DifficultyLevel.MEDIUM),
        ("Microsoft", "How do you handle feedback that you disagree with?", "hr", DifficultyLevel.EASY),
        ("Netflix", "How would you design a scalable video streaming/recommendation system?", "technical", DifficultyLevel.HARD),
        ("Apple", "Describe a time you obsessed over a small detail that mattered.", "hr", DifficultyLevel.MEDIUM),
        ("Meta", "Design the News Feed ranking system.", "technical", DifficultyLevel.HARD),
        ("Infosys", "Explain OOP concepts with real-world examples.", "technical", DifficultyLevel.EASY),
        ("TCS", "Why do you want to join TCS?", "hr", DifficultyLevel.EASY),
        ("Zoho", "How would you design a lightweight CRM data model?", "technical", DifficultyLevel.MEDIUM),
    ]
    for company, question, category, diff in company_qs:
        db.add(CompanyQuestion(company=company, question=question, category=category, difficulty=diff))
    print(f"Seeded {len(company_qs)} company questions.")

# ---------- Aptitude questions ----------
if db.query(AptitudeQuestion).count() == 0:
    aptitude_qs = [
        (AptitudeCategory.QUANTITATIVE, "A train travels 60 km in 45 minutes. What is its speed in km/h?",
         "60", "75", "80", "90", "d", "Speed = 60 / 0.75 hr = 80 km/h."),
        (AptitudeCategory.QUANTITATIVE, "What is 15% of 240?",
         "24", "30", "36", "40", "c", "15% of 240 = 0.15 * 240 = 36."),
        (AptitudeCategory.LOGICAL, "Find the next number: 2, 6, 12, 20, 30, ?",
         "38", "40", "42", "44", "c", "Differences are 4,6,8,10,12 -> 30+12=42."),
        (AptitudeCategory.LOGICAL, "If all Bloops are Razzles and all Razzles are Lazzles, are all Bloops Lazzles?",
         "Yes", "No", "Cannot be determined", "Only some", "a", "Transitive property of the given statements."),
        (AptitudeCategory.VERBAL, "Choose the synonym of 'Meticulous'.",
         "Careless", "Thorough", "Quick", "Vague", "b", "Meticulous means showing great attention to detail."),
        (AptitudeCategory.VERBAL, "Choose the antonym of 'Benevolent'.",
         "Kind", "Generous", "Malevolent", "Charitable", "c", "Malevolent is the direct opposite of benevolent."),
    ]
    for category, q, a, b, c, d, correct, exp in aptitude_qs:
        db.add(AptitudeQuestion(
            category=category, question=q, option_a=a, option_b=b, option_c=c, option_d=d,
            correct_option=correct, explanation=exp,
        ))
    print(f"Seeded {len(aptitude_qs)} aptitude questions.")

# ---------- Achievements ----------
if db.query(Achievement).count() == 0:
    achievements = [
        ("first_blood", "First Blood", "Solved your first coding problem.", "code", 10),
        ("interview_rookie", "Interview Rookie", "Completed your first AI mock interview.", "mic", 20),
        ("streak_7", "7-Day Streak", "Practiced for 7 consecutive days.", "flame", 0),
        ("century_club", "Century Club", "Earned 100 total points.", "trophy", 100),
        ("aptitude_ace", "Aptitude Ace", "Answered 20 aptitude questions correctly.", "brain", 0),
    ]
    for code, title, desc, icon, pts in achievements:
        db.add(Achievement(code=code, title=title, description=desc, icon=icon, points_required=pts))
    print(f"Seeded {len(achievements)} achievements.")

db.commit()
db.close()
print("Seeding complete.")
