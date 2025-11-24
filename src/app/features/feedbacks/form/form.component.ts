// src/app/features/feedbacks/form/form.component.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FeedbackService } from '../../../shared/data/feedback.service';
import { Feedback } from '../../../models/feedback';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-form',
  templateUrl: './form.component.html',
  styleUrls: ['./form.component.css']
})
export class FormComponent implements OnInit {
  id_event!: number;
  feedbacks$!: Observable<Feedback[]>;
  feedbackForm!: FormGroup;
  editingId: number | null = null;
  currentUserId = 1; // Hardcoded for demo; replace with actual user service if available

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private feedbackService: FeedbackService
  ) {
    this.feedbackForm = this.fb.group({
      content: ['', [Validators.required, Validators.minLength(5)]],
      rate: [1, [Validators.required, Validators.min(1), Validators.max(5)]]
    });
  }

  ngOnInit() {
    this.id_event = +this.route.snapshot.params['id'];
    this.loadFeedbacks();
  }

  loadFeedbacks() {
    this.feedbacks$ = this.feedbackService.getFeedbacksByEvent(this.id_event);
  }

  onSubmit() {
    if (this.feedbackForm.valid) {
      const formValue = this.feedbackForm.value;
      const feedbackData = {
        id_user: this.currentUserId,
        id_event: this.id_event,
        content: formValue.content,
        rate: formValue.rate,
        date: new Date()
      };

      if (this.editingId) {
        const feedback: Feedback = { ...feedbackData, id: this.editingId };
        this.feedbackService.updateFeedback(feedback).subscribe({
          next: () => {
            this.resetForm();
            this.loadFeedbacks();
          },
          error: (err) => console.error('Update failed', err)
        });
      } else {
        // For create, id is optional, so pass partial
        const partialFeedback = feedbackData as Partial<Feedback>;
        this.feedbackService.createFeedback(partialFeedback as Feedback).subscribe({
          next: () => {
            this.feedbackForm.reset({ rate: 1 });
            this.loadFeedbacks();
          },
          error: (err) => console.error('Create failed', err)
        });
      }
    }
  }

  onEdit(feedback: Feedback) {
    if (feedback.id_user === this.currentUserId) {
      this.editingId = feedback.id!;
      this.feedbackForm.patchValue({
        content: feedback.content,
        rate: feedback.rate
      });
    }
  }

  onDelete(id: number) {
    if (confirm('Are you sure you want to delete this feedback?')) {
      this.feedbackService.deleteFeedback(id).subscribe({
        next: () => this.loadFeedbacks(),
        error: (err) => console.error('Delete failed', err)
      });
    }
  }

  resetForm() {
    this.feedbackForm.reset({ rate: 1 });
    this.editingId = null;
  }

  getStars(rate: number): string[] {
    return Array(5).fill(0).map((_, i) => (i < rate ? '★' : '☆'));
  }

  trackById(index: number, feedback: Feedback): number {
    return feedback.id!;
  }
}