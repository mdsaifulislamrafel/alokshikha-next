"use client";

import React, { useState } from "react";
import { useGetQuizQuery } from "@/redux/features/quiz/quizApi";
import QuizCard from "./_components/QuizCard";
import { Button } from "@/components/ui/button";
import CreateQuizDialog from "./_components/CreateQuizDialog";
import LoadingState from "@/components/shared/LoadingState";
import EmptyState from "@/components/shared/EmptyState";
import UpdateQuizDialog from "./_components/UpdateQuizDialog";

export default function Quiz() {
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
const [selectedQuiz, setSelectedQuiz] = useState<any>(null);
  const { data: quizRes, isLoading } = useGetQuizQuery();

  const quizes = quizRes?.data || [];
  console.log(quizes);

  if (isLoading) return <LoadingState message="Loading quizzes..." />;

  return (
    <section className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">All Quizzes</h1>
        <Button onClick={() => setOpen(true)}>+ Create Quiz</Button>
      </div>

      {quizes.length > 0 ? (
        <div className="flex flex-col gap-3">
          {quizes.map((quiz: any, index: number) => (
            <QuizCard key={quiz._id} quiz={quiz}   onEdit={(q) => {
      setSelectedQuiz(q);
      setEditOpen(true);
    }}/>
          ))}
        </div>
      ) : (
        <EmptyState message="No quizzes found" />
      )}

      <CreateQuizDialog open={open} onOpenChange={setOpen} />
      <UpdateQuizDialog
  open={editOpen}
  onOpenChange={setEditOpen}
  quiz={selectedQuiz}
/>
    </section>
  );
}
