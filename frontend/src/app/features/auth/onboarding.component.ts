import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { NzStepsModule } from 'ng-zorro-antd/steps';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzUploadModule, NzUploadXHRArgs } from 'ng-zorro-antd/upload';
import { NzMessageService } from 'ng-zorro-antd/message';
import { OnboardingService } from '../../core/services/onboarding.service';
import { DocumentsService } from '../../core/services/documents.service';

@Component({
    selector: 'app-onboarding',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        NzStepsModule,
        NzFormModule,
        NzInputModule,
        NzButtonModule,
        NzUploadModule
    ],
    templateUrl: './onboarding.component.html',
    styleUrls: ['./onboarding.component.css']
})
export class OnboardingComponent {
    current = 0;
    companyForm: FormGroup;
    isLoading = false;

    companyId: string | null = null;
    uploadProgress = 0;
    uploadError: string | null = null;
    ocrText: string | null = null;
    ocrExtracted: { company_name?: string | null; tax_id?: string | null } | null = null;
    ocrPage: { current: number; total: number } | null = null;
    verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'FLAGGED' = 'PENDING';

    constructor(
        private fb: FormBuilder,
        private onboardingService: OnboardingService,
        private documentsService: DocumentsService,
        private router: Router,
        private message: NzMessageService
    ) {
        this.companyForm = this.fb.group({
            name: ['', [Validators.required]],
            taxId: ['', [Validators.required]],
            sector: ['', [Validators.required]],
            location: ['', [Validators.required]]
        });
    }

    pre(): void {
        this.current -= 1;
    }

    next(): void {
        if (this.current === 0) {
            if (!this.companyForm.valid) {
                this.message.warning('Please complete all fields first.');
                return;
            }

            if (this.companyId) {
                this.current += 1;
                return;
            }

            this.isLoading = true;
            this.onboardingService.onboardCompany(this.companyForm.value).subscribe({
                next: (company) => {
                    this.isLoading = false;
                    this.companyId = company.id;
                    this.current += 1;
                },
                error: () => {
                    this.isLoading = false;
                    this.message.error('Failed to save company info. Please try again.');
                },
            });
            return;
        }

        this.current += 1;
    }

    customUpload = (item: NzUploadXHRArgs) => {
        const file = item.file as unknown as File;

        if (!this.companyId) {
            this.uploadError = 'Missing companyId. Please complete company info first.';
            item.onError?.(new Error(this.uploadError) as any, item.file);
            return;
        }

        this.uploadError = null;
        this.uploadProgress = 0;
        this.ocrText = null;
        this.ocrExtracted = null;
        this.ocrPage = null;

        const sub = this.documentsService.startOcrJob(file, this.companyId).subscribe({
            next: (event) => {
                if (event.type === HttpEventType.UploadProgress) {
                    const total = event.total || 0;
                    const percent = total > 0 ? Math.round((50 * event.loaded) / total) : 0;
                    this.uploadProgress = percent;
                    item.onProgress?.({ percent }, item.file);
                    return;
                }

                if (event instanceof HttpResponse) {
                    const job = event.body?.data;
                    if (!job?.jobId || !job?.token) {
                        const msg = 'OCR job did not return jobId/token';
                        this.uploadError = msg;
                        item.onError?.(new Error(msg) as any, item.file);
                        return;
                    }

                    this.uploadProgress = Math.max(this.uploadProgress, 55);

                    const url = `http://localhost:3000/documents/ocr-jobs/${job.jobId}/events?token=${encodeURIComponent(job.token)}`;
                    const es = new EventSource(url);

                    es.onmessage = (msgEvent) => {
                        try {
                            const payload = JSON.parse(msgEvent.data);
                            const progress = typeof payload.progress === 'number' ? payload.progress : undefined;
                            if (progress !== undefined) {
                                this.uploadProgress = Math.max(this.uploadProgress, progress);
                            }

                            if (payload.status === 'ocr_pages' && payload.pagesTotal) {
                                this.ocrPage = { current: 0, total: payload.pagesTotal };
                            }

                            if ((payload.status === 'ocr_page_started' || payload.status === 'ocr_page_done') && payload.page && payload.pagesTotal) {
                                this.ocrPage = { current: payload.page, total: payload.pagesTotal };
                            }

                            if (payload.status === 'completed' && payload.document) {
                                const document = payload.document;
                                const ocrResults = document?.ocrResults;
                                this.ocrText = ocrResults?.full_text || null;
                                this.ocrExtracted = ocrResults?.extracted || null;
                                this.uploadProgress = 100;
                                item.onSuccess?.(document, item.file, event);
                                this.message.success('OCR complete.');

                                // Refresh company verification status
                                this.refreshVerificationStatus();
                                es.close();
                            }

                            if (payload.status === 'error') {
                                const errMsg = payload.message || 'OCR job failed';
                                this.uploadError = errMsg;
                                item.onError?.(new Error(errMsg) as any, item.file);
                                this.message.error(errMsg);
                                es.close();
                            }
                        } catch {
                            // ignore malformed events
                        }
                    };

                    es.onerror = () => {
                        const msg = 'Lost connection to OCR progress stream';
                        this.uploadError = msg;
                        this.message.error(msg);
                        es.close();
                    };
                }
            },
            error: (err) => {
                const msg = err?.error?.message || err?.message || 'Failed to start OCR job';
                this.uploadError = msg;
                item.onError?.(err, item.file);
                this.message.error(msg);
            },
        });

        return sub;
    };

    refreshVerificationStatus(): void {
        if (!this.companyId) return;
        this.onboardingService.getMyCompany().subscribe({
            next: (company) => {
                this.verificationStatus = company.verificationStatus;
            },
            error: () => {
                // ignore; keep current status
            },
        });
    }

    done(): void {
        if (!this.companyId) {
            this.message.warning('Please complete company info first.');
            return;
        }

        if (!this.ocrText) {
            this.message.warning('Please upload at least one document to run OCR.');
            return;
        }

        if (this.verificationStatus !== 'VERIFIED') {
            this.message.warning('Your company is not yet verified after KYC OCR. Please wait for verification.');
            return;
        }

        this.message.success('Onboarding complete! Your profile is ready.');
        this.router.navigate(['/discovery']);
    }
}
