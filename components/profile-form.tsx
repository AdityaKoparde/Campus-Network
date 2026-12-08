"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SubjectPicker } from "@/components/subject-picker";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { COLLEGES } from "@/lib/site";
import { useStore } from "@/lib/store";

const HANDLE = /^[a-z0-9](?:[a-z0-9._-]{1,28}[a-z0-9])?$/;
const UPI = /^[a-z0-9][a-z0-9._-]{1,}@[a-z]{2,}$/;

export function ProfileForm() {
  const router = useRouter();
  const { courses, createProfile } = useStore();

  const [handle, setHandle] = useState("");
  const [name, setName] = useState("");
  const [college, setCollege] = useState(COLLEGES[0]);
  const [bio, setBio] = useState("");
  const [upiId, setUpiId] = useState("");
  const [canHelp, setCanHelp] = useState<string[]>([]);
  const [studies, setStudies] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(null);

    const cleanHandle = handle.trim().toLowerCase();
    if (!HANDLE.test(cleanHandle)) {
      setError("Handles are 3–30 characters: lowercase letters, numbers, dots, dashes or underscores.");
      return;
    }
    if (name.trim().length < 2) {
      setError("Add your name — a classmate needs to know who is turning up.");
      return;
    }
    if (upiId.trim() && !UPI.test(upiId.trim().toLowerCase())) {
      setError("That UPI ID reads wrong. It looks like riya@okhdfcbank.");
      return;
    }

    setBusy(true);
    try {
      const result = await createProfile({ handle: cleanHandle, name, college, bio, canHelp, studies, upiId });
      if (!result.ok) {
        setError(result.message ?? "That did not save.");
        return;
      }
      router.push("/browse");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "That did not save.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border-2 border-ink bg-paper px-4 py-5 sm:px-6">
      <h2 className="font-display text-[32px] leading-none text-ink">Make your card</h2>
      <p className="mt-2 max-w-[52ch] text-[17.5px] leading-relaxed text-ink-soft">
        This is what a classmate reads before they raise a hand for you. Keep it honest — nobody needs
        your marks.
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="handle" htmlFor="handle" hint="lowercase, no spaces" required>
          <Input
            id="handle"
            value={handle}
            onChange={(event) => setHandle(event.target.value)}
            placeholder="riya.does.dsa"
            autoComplete="username"
            maxLength={30}
            spellCheck={false}
          />
        </Field>
        <Field label="name" htmlFor="name" required>
          <Input
            id="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Riya Kulkarni"
            autoComplete="name"
            maxLength={80}
          />
        </Field>
      </div>

      <Field label="college" htmlFor="college" className="mt-4" required>
        <Select id="college" value={college} onChange={(event) => setCollege(event.target.value)}>
          {COLLEGES.map((entry) => (
            <option key={entry} value={entry}>
              {entry}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="one line about you" htmlFor="bio" className="mt-4">
        <Textarea
          id="bio"
          rows={2}
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          maxLength={400}
          placeholder="Third year CS. Fast with DSA, hopeless at isometric views."
        />
      </Field>

      <Field
        label="UPI ID"
        htmlFor="upi"
        className="mt-4"
        hint="optional — so a classmate can pay you without hunting for change"
      >
        <Input
          id="upi"
          value={upiId}
          onChange={(event) => setUpiId(event.target.value)}
          placeholder="riya@okhdfcbank"
          autoComplete="off"
          spellCheck={false}
          maxLength={80}
        />
      </Field>

      <SubjectPicker
        id="can-help"
        label="Subjects I can help with"
        hint="search your VTU code or subject name"
        courses={courses}
        value={canHelp}
        onChange={setCanHelp}
        tone="ink"
      />

      <SubjectPicker
        id="studies"
        label="Subjects I am taking"
        hint="your own semester's codes"
        courses={courses}
        value={studies}
        onChange={setStudies}
        tone="indigo"
      />

      {error ? (
        <p className="mt-4 border-l-2 border-riso-red pl-3 font-mono text-[14px] uppercase leading-relaxed tracking-[0.08em] text-riso-red">
          {error}
        </p>
      ) : null}

      <Button className="mt-5" size="lg" onClick={() => void submit()} disabled={busy}>
        {busy ? "making your card…" : "Join the board"}
      </Button>
    </div>
  );
}
