import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NzStepsModule } from 'ng-zorro-antd/steps';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzUploadModule } from 'ng-zorro-antd/upload';
import { NzMessageService } from 'ng-zorro-antd/message';
import { OnboardingService } from '../../core/services/onboarding.service';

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

    constructor(
        private fb: FormBuilder,
        private onboardingService: OnboardingService,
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
        this.current += 1;
    }

    done(): void {
        if (this.companyForm.valid) {
            this.isLoading = true;
            this.onboardingService.onboardCompany(this.companyForm.value).subscribe({
                next: () => {
                    this.isLoading = false;
                    this.message.success('Onboarding complete! Your profile is ready.');
                    this.router.navigate(['/discovery']);
                },
                error: (err) => {
                    this.isLoading = false;
                    this.message.error('Failed to complete onboarding. Please try again.');
                }
            });
        } else {
            this.message.warning('Please complete all fields first.');
        }
    }
}
