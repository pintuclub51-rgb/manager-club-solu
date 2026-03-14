import { useState, useEffect } from "react";
import { Apple, Dumbbell, Plus, Loader2, Trash2, RefreshCw, Sparkles } from "lucide-react";
import { useApiList, useApiMutation } from "@/hooks/useSupabaseData";
import { supabase } from "@/integrations/supabase/client";

interface PlanPanelProps {
  gymId: string;
  resource: string;
  title: string;
  icon: typeof Apple;
  nameLabel: string;
  descLabel: string;
  aiPromptType: "diet" | "workout";
}

function PlanAssignPanel({ gymId, resource, title, icon: Icon, nameLabel, descLabel, aiPromptType }: PlanPanelProps) {
  const { data, loading, refresh } = useApiList<Record<string, unknown>>(resource, { gym_id: gymId });
  const { data: members } = useApiList<Record<string, unknown>>("members", { gym_id: gymId });
  const { create, remove, loading: mutating } = useApiMutation(resource);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", member_id: "" });
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiForm, setAiForm] = useState({ goal: "weight_loss", level: "beginner", weight: "", height: "" });
  const [showAi, setShowAi] = useState(false);

  useEffect(() => { refresh(); }, [gymId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Record<string, unknown> = { name: form.name, description: form.description, gym_id: gymId };
    if (form.member_id) payload.member_id = form.member_id;
    await create(payload);
    setForm({ name: "", description: "", member_id: "" });
    setShowForm(false);
    refresh();
  };

  const generateWithAI = async () => {
    setAiGenerating(true);
    try {
      const prompt = aiPromptType === "diet"
        ? `Generate a weekly diet plan for a person with goal: ${aiForm.goal}, weight: ${aiForm.weight || "not specified"}kg, height: ${aiForm.height || "not specified"}cm, fitness level: ${aiForm.level}. 
           Format as a structured plan with day-wise meals (Breakfast, Lunch, Snack, Dinner). Include approximate calories. Keep it practical for Indian diet preferences. Return plain text, no markdown.`
        : `Generate a weekly workout plan for a person with goal: ${aiForm.goal}, fitness level: ${aiForm.level}, weight: ${aiForm.weight || "not specified"}kg. 
           Format as a structured plan with day-wise exercises (sets x reps). Include rest days. Keep it practical for a gym setting. Return plain text, no markdown.`;

      const { data: aiResponse, error } = await supabase.functions.invoke("ai-generate-plan", {
        body: { prompt, type: aiPromptType },
      });

      if (error) throw error;

      const planName = aiPromptType === "diet"
        ? `AI Diet Plan - ${aiForm.goal.replace("_", " ")} (${aiForm.level})`
        : `AI Workout Plan - ${aiForm.goal.replace("_", " ")} (${aiForm.level})`;

      setForm({
        name: planName,
        description: aiResponse?.plan || "AI plan generation completed. Please edit the details.",
        member_id: form.member_id,
      });
      setShowAi(false);
      setShowForm(true);
    } catch (err) {
      console.error("AI generation error:", err);
      // Fallback: generate a basic plan locally
      const fallbackPlan = aiPromptType === "diet"
        ? generateFallbackDiet(aiForm)
        : generateFallbackWorkout(aiForm);
      setForm({
        name: `${aiPromptType === "diet" ? "Diet" : "Workout"} Plan - ${aiForm.goal.replace("_", " ")}`,
        description: fallbackPlan,
        member_id: form.member_id,
      });
      setShowAi(false);
      setShowForm(true);
    }
    setAiGenerating(false);
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">{title}</h2>
        <div className="flex gap-2">
          <button onClick={refresh} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <RefreshCw size={16} />
          </button>
          <button onClick={() => { setShowAi(!showAi); setShowForm(false); }} className="flex items-center gap-2 rounded-lg border border-primary/50 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/20 transition-colors">
            <Sparkles size={16} /> AI Generate
          </button>
          <button onClick={() => { setShowForm(!showForm); setShowAi(false); }} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
            <Plus size={16} /> Manual Add
          </button>
        </div>
      </div>

      {/* AI Generator */}
      {showAi && (
        <div className="glass rounded-xl p-5 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={18} className="text-primary" />
            <h3 className="font-display text-base font-semibold">AI {title} Generator</h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <select value={aiForm.goal} onChange={(e) => setAiForm({ ...aiForm, goal: e.target.value })} className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
              <option value="weight_loss">Weight Loss</option>
              <option value="muscle_gain">Muscle Gain</option>
              <option value="maintenance">Maintenance</option>
              <option value="endurance">Endurance</option>
              <option value="strength">Strength Training</option>
            </select>
            <select value={aiForm.level} onChange={(e) => setAiForm({ ...aiForm, level: e.target.value })} className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            <input type="number" placeholder="Weight (kg)" value={aiForm.weight} onChange={(e) => setAiForm({ ...aiForm, weight: e.target.value })} className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
            <input type="number" placeholder="Height (cm)" value={aiForm.height} onChange={(e) => setAiForm({ ...aiForm, height: e.target.value })} className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
          </div>
          <button onClick={generateWithAI} disabled={aiGenerating} className="mt-4 flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">
            {aiGenerating ? <><Loader2 size={16} className="animate-spin" /> Generating…</> : <><Sparkles size={16} /> Generate {title}</>}
          </button>
        </div>
      )}

      {/* Manual Form */}
      {showForm && (
        <form onSubmit={handleAdd} className="glass rounded-xl p-5 mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input placeholder={nameLabel} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
          <select value={form.member_id} onChange={(e) => setForm({ ...form, member_id: e.target.value })} className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
            <option value="">All Members</option>
            {members.map((m) => (
              <option key={String(m.id)} value={String(m.id)}>{String(m.name || m.id)}</option>
            ))}
          </select>
          <textarea placeholder={descLabel} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} className="sm:col-span-2 lg:col-span-3 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
          <button type="submit" disabled={mutating} className="sm:col-span-2 lg:col-span-3 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
            {mutating ? "Saving…" : "Save Plan"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary" size={28} /></div>
      ) : data.length === 0 ? (
        <div className="glass rounded-xl p-8 text-center">
          <Icon size={48} className="mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">No {title.toLowerCase()}s created yet. Use AI Generate or Manual Add to get started.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((d) => (
            <div key={String(d.id)} className="glass glass-hover rounded-xl p-5 flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold">{String(d.name || "—")}</h3>
                <p className="text-sm text-muted-foreground mt-1 whitespace-pre-line line-clamp-6">{String(d.description || "—")}</p>
                {d.member_id && <p className="text-xs text-primary mt-2">Assigned to member</p>}
              </div>
              <button onClick={() => { remove(String(d.id)); refresh(); }} className="text-muted-foreground hover:text-destructive transition-colors ml-3 shrink-0">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Fallback plans when AI edge function is not available
function generateFallbackDiet(form: { goal: string; level: string; weight: string; height: string }): string {
  const plans: Record<string, string> = {
    weight_loss: `Monday-Friday:
Breakfast: Oats with banana & almonds (300 cal)
Mid-morning: Green tea + 2 boiled eggs (200 cal)
Lunch: Brown rice + dal + sabzi + salad (450 cal)
Snack: Fruits or makhana (150 cal)
Dinner: Grilled paneer/chicken + roti + soup (400 cal)

Saturday-Sunday:
Breakfast: Poha/Upma + curd (350 cal)
Lunch: Chapati + rajma/chole + salad (500 cal)
Dinner: Light soup + grilled veggies (350 cal)

Daily target: ~1500-1800 calories`,
    muscle_gain: `Monday-Friday:
Breakfast: 4 egg whites + 2 whole eggs + toast + banana (500 cal)
Mid-morning: Protein shake + peanut butter toast (400 cal)
Lunch: Chicken/paneer + rice + dal + veggies (600 cal)
Post-workout: Protein shake + banana (300 cal)
Dinner: Fish/chicken + roti + salad (500 cal)
Before bed: Milk + almonds (200 cal)

Daily target: ~2500-3000 calories`,
    maintenance: `Balanced daily plan:
Breakfast: Paratha/toast + egg + fruit (400 cal)
Lunch: Rice + dal + sabzi + curd (500 cal)
Snack: Nuts + fruit (200 cal)
Dinner: Roti + curry + salad (450 cal)

Daily target: ~1800-2200 calories`,
  };
  return plans[form.goal] || plans.maintenance;
}

function generateFallbackWorkout(form: { goal: string; level: string; weight: string }): string {
  const plans: Record<string, string> = {
    weight_loss: `Monday: Cardio + Full Body
- Treadmill 20 min
- Burpees 3x15
- Squats 3x20
- Push-ups 3x15
- Plank 3x45sec

Tuesday: Upper Body
- Dumbbell Press 3x12
- Lat Pulldown 3x12
- Shoulder Press 3x12
- Bicep Curls 3x15

Wednesday: Cardio + Core
- Cycling 30 min
- Crunches 3x20
- Leg Raises 3x15
- Russian Twists 3x20

Thursday: Lower Body
- Squats 4x15
- Lunges 3x12 each
- Leg Press 3x15
- Calf Raises 3x20

Friday: HIIT
- Jump rope 5 min
- Box jumps 3x12
- Mountain climbers 3x20
- Kettlebell swings 3x15

Saturday: Active Recovery (yoga/stretching)
Sunday: Rest`,
    muscle_gain: `Monday: Chest + Triceps
- Bench Press 4x8
- Incline DB Press 3x10
- Cable Flyes 3x12
- Tricep Dips 3x10
- Skull Crushers 3x12

Tuesday: Back + Biceps
- Deadlift 4x6
- Pull-ups 3x10
- Barbell Rows 3x10
- DB Curls 3x12
- Hammer Curls 3x12

Wednesday: Rest

Thursday: Shoulders + Arms
- OHP 4x8
- Lateral Raises 3x15
- Face Pulls 3x15
- Barbell Curls 3x10
- Overhead Tricep Ext 3x12

Friday: Legs
- Squats 4x8
- Romanian Deadlift 3x10
- Leg Press 3x12
- Leg Curls 3x12
- Calf Raises 4x15

Saturday: Full Body / Weak Points
Sunday: Rest`,
  };
  return plans[form.goal] || plans.muscle_gain;
}

export function DietPlanPanel({ gymId }: { gymId: string }) {
  return (
    <PlanAssignPanel
      gymId={gymId}
      resource="diet-plans"
      title="Diet Plan"
      icon={Apple}
      nameLabel="Plan name (e.g. Weight Loss Diet)"
      descLabel="Meals & items (e.g. Breakfast: Oats, Eggs…)"
      aiPromptType="diet"
    />
  );
}

export function WorkoutPlanPanel({ gymId }: { gymId: string }) {
  return (
    <PlanAssignPanel
      gymId={gymId}
      resource="workouts"
      title="Workout Plan"
      icon={Dumbbell}
      nameLabel="Plan name (e.g. Push Day)"
      descLabel="Exercises (e.g. Bench Press 4x12, Flies 3x15…)"
      aiPromptType="workout"
    />
  );
}
