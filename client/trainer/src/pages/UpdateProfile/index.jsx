import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import DropDown from '@commonClient/components/DropDown';
import Input from '@commonClient/components/Input';
import FileUpload from '@commonClient/components/FileUpload';
import Button from '@commonClient/components/Button/Button';
import styles from './style.module.scss';
import { uploadService } from '@commonClient/api/uploadApi';
import useAuthStore from '../../stores/authStore';

const UpdateProfile = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { user, updateProfile } = useAuthStore();

    const [formData, setFormData] = useState({
        firstName: user?.fullName?.split(' ')[0] || '',
        lastName: user?.fullName?.split(' ')[1] || '',
        phone: user?.phone || '',
        email: user?.email || '',
        organisation: user?.organisation || '',
        education: user?.education || '',
        yearsOfExperience: user?.yearsOfExperience || '',
        licenseNumber: user?.licenseNumber || '',
        majorSpecialization: user?.majorSpecialization || '',
        secondSpecialization: Array.isArray(user?.secondSpecialization) ? user.secondSpecialization : [],
        consultingMethod: user?.consultingMethod || '',
        languages: Array.isArray(user?.languages) ? user.languages : [],
        fullSessionPrice: user?.fullSessionPrice || '',
        shortSessionPrice: user?.shortSessionPrice || '',
        videoConsulting: user?.videoConsulting || false,
        profileImage: user?.profileImage || null
    });

    const [selectedImage, setSelectedImage] = useState(user?.profileImage || null);
    const [imageUrl, setImageUrl] = useState(user?.profileImage || null);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [uploadError, setUploadError] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [showPersonalDetails, setShowPersonalDetails] = useState(true);
    const [showProfessionalDetails, setShowProfessionalDetails] = useState(false);

    const consultingMethods = [
        t('consultingMethods.method1'),
        t('consultingMethods.method2'),
        t('consultingMethods.method3'),
        t('consultingMethods.method4'),
        t('consultingMethods.method5'),
        t('consultingMethods.method6')
    ];

    const expertiseOptions = [
        t('expertiseOptions.expertise1'),
        t('expertiseOptions.expertise2'),
        t('expertiseOptions.expertise3'),
        t('expertiseOptions.expertise4'),
        t('expertiseOptions.expertise5')
    ];

    const languageOptions = [
        t('languageOptions.hebrew'),
        t('languageOptions.english'),
        t('languageOptions.arabic'),
        t('languageOptions.russian'),
        t('languageOptions.french'),
        t('languageOptions.spanish')
    ];

    const handleInputChange = (field, value) => {
        let newValue = value;
        if (field === "fullSessionPrice" || field === "shortSessionPrice" || field === "yearsOfExperience") {
            newValue = Number(value);
        }
        setFormData(prev => ({ ...prev, [field]: newValue }));
    };

    const handleSecondSpecialization = (specialization) => {
        if (!formData.secondSpecialization.includes(specialization) && formData.secondSpecialization.length < 3) {
            setFormData(prev => ({
                ...prev,
                secondSpecialization: [...prev.secondSpecialization, specialization]
            }));
        }
    };

    const removeSecondSpecialization = (specializationToRemove) => {
        setFormData(prev => ({
            ...prev,
            secondSpecialization: prev.secondSpecialization.filter(spec => spec !== specializationToRemove)
        }));
    };

    const handleLanguages = (language) => {
        if (!formData.languages.includes(language) && formData.languages.length < 3) {
            setFormData(prev => ({
                ...prev,
                languages: [...prev.languages, language]
            }));
        }
    };

    const removeLanguage = (languageToRemove) => {
        setFormData(prev => ({
            ...prev,
            languages: prev.languages.filter(lang => lang !== languageToRemove)
        }));
    };
console
    const handleImageSelect = async (file) => {
        setUploadingImage(true);
        setUploadError(null);
        try {
            const result = await uploadService.uploadImage(file);
            setSelectedImage(file);
            setImageUrl(result.fileUrl);
        } catch (error) {
            setUploadError(error.message);
            setSelectedImage(null);
            setImageUrl(null);
        } finally {
            setUploadingImage(false);
        }
    };

    const handleRemoveImage = () => {
        setSelectedImage(null);
        setImageUrl(null);
        setUploadError(null);
        setFormData(prev => ({ ...prev, profileImage: null }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const data = {
                fullName: `${formData.firstName} ${formData.lastName}`,
                phone: formData.phone,
                email: formData.email,
                organisation: formData.organisation,
                education: formData.education,
                yearsOfExperience: formData.yearsOfExperience,
                licenseNumber: formData.licenseNumber,
                majorSpecialization: formData.majorSpecialization,
                secondSpecialization: formData.secondSpecialization.join(', '),
                consultingMethod: formData.consultingMethod,
                languages: formData.languages,
                fullSessionPrice: formData.fullSessionPrice,
                shortSessionPrice: formData.shortSessionPrice,
                videoConsulting: formData.videoConsulting,
                profileImage: imageUrl
            };
            await updateProfile(data);
            // ניווט לעמוד הפרופיל אחרי שמירה מוצלחת
            navigate('/profile');
        } catch (err) {
            alert(err.message || t('updateFailed'));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className={styles.container}>
            <h1 className={styles.headerTitle}>{t('updateProfile')}</h1>
            <form className={styles.updateForm} onSubmit={handleSubmit}>
                <DropDown
                    title={t('personalDetails')}
                    open={showPersonalDetails}
                    onToggle={() => setShowPersonalDetails(prev => !prev)}
                >
                    <div className={styles.inputGroup}>
                        <Input
                            type="text"
                            label={t('firstName')}
                            value={formData.firstName}
                            onChange={handleInputChange}
                            name="firstName"
                            placeholder={user?.fullName?.split(' ')[0] || ''}
                            required
                        />
                        <Input
                            type="text"
                            label={t('lastName')}
                            value={formData.lastName}
                            onChange={handleInputChange}
                            name="lastName"
                            placeholder={user?.fullName?.split(' ')[1] || ''}
                            required
                        />
                        <Input
                            type="tel"
                            label={t('phoneNumber')}
                            value={formData.phone}
                            onChange={handleInputChange}
                            name="phone"
                            placeholder={user?.phone || ''}
                            required
                        />
                        <Input
                            type="email"
                            label={t('email')}
                            value={formData.email}
                            onChange={handleInputChange}
                            name="email"
                            placeholder={user?.email || ''}
                            required
                        />
                        <Input
                            isDropdown
                            label={t('organization')}
                            value={formData.organisation}
                            onChange={handleInputChange}
                            name="organisation"
                            options={[
                                t('organizations.israeliConsultants'),
                                t('organizations.israeliCoaches'),
                                t('organizations.psychologists'),
                                t('organizations.socialWorkers'),
                                t('organizations.other')
                            ]}
                            placeholder={t('selectOrganization')}
                        />
                        <Button type="button" onClick={() => { setShowPersonalDetails(false); setShowProfessionalDetails(true); }}>
                            {t('confirm')}
                        </Button>
                    </div>
                </DropDown>

                <DropDown
                    title={t('professionalDetails')}
                    open={showProfessionalDetails}
                    onToggle={() => setShowProfessionalDetails(prev => !prev)}
                >
                    <div className={styles.inputGroup}>
                        <Input
                            type="text"
                            label={t('education')}
                            value={formData.education}
                            onChange={handleInputChange}
                            name="education"
                            placeholder={user?.education || ''}
                            required
                        />
                        <Input
                            type="number"
                            label={t('yearsOfExperience')}
                            value={formData.yearsOfExperience}
                            onChange={handleInputChange}
                            name="yearsOfExperience"
                            placeholder={user?.yearsOfExperience || ''}
                            required
                        />
                        <Input
                            type="text"
                            label={t('licenseNumber')}
                            value={formData.licenseNumber}
                            onChange={handleInputChange}
                            name="licenseNumber"
                            placeholder={user?.licenseNumber || ''}
                            required
                        />
                        <Input
                            isDropdown
                            label={t('majorSpecialization')}
                            value={formData.majorSpecialization}
                            onChange={handleInputChange}
                            name="majorSpecialization"
                            options={expertiseOptions}
                            placeholder={user?.majorSpecialization || ''}
                        />
                        <Input
                            isDropdown
                            label={t('secondaryExpertise')}
                            value=""
                            onChange={(name, value) => handleSecondSpecialization(value)}
                            name="secondSpecialization"
                            options={expertiseOptions}
                            placeholder={t('selectSecondarySpecialization')}
                        />
                        <div className={styles.tags}>
                            {Array.isArray(formData.secondSpecialization) && formData.secondSpecialization.map((spec, i) => (
                                <span key={i} className={styles.tag} onClick={() => removeSecondSpecialization(spec)}>
                                    {spec}
                                </span>
                            ))}
                        </div>
                        <Input
                            isDropdown
                            label={t('consultingMethod')}
                            value={formData.consultingMethod}
                            onChange={handleInputChange}
                            name="consultingMethod"
                            options={consultingMethods}
                            placeholder={user?.consultingMethod || ''}
                        />
                        <Input
                            isDropdown
                            label={t('languages')}
                            value=""
                            onChange={(name, value) => handleLanguages(value)}
                            name="languages"
                            options={languageOptions}
                            placeholder={t('selectLanguages')}
                        />
                        <div className={styles.tags}>
                            {formData.languages.map((language, index) => (
                                <span key={index} className={styles.tag} onClick={() => removeLanguage(language)}>
                                    {language}
                                </span>
                            ))}
                        </div>

                        <Input
                            type="number"
                            label={t('fullSessionPrice')}
                            value={formData.fullSessionPrice}
                            onChange={handleInputChange}
                            name="fullSessionPrice"
                            placeholder={user?.fullSessionPrice || ''}
                        />
                        <Input
                            type="number"
                            label={t('shortSessionPrice')}
                            value={formData.shortSessionPrice}
                            onChange={handleInputChange}
                            name="shortSessionPrice"
                            placeholder={user?.shortSessionPrice || ''}
                        />
                        <Input
                            type="checkbox"
                            label={t('videoConsulting')}
                            checked={formData.videoConsulting}
                            onChange={handleInputChange}
                            name="videoConsulting"
                        />

                        <FileUpload
                            onFileSelect={handleImageSelect}
                            type="image"
                            accept="image/*"
                            label={uploadingImage ? t('loading') : t('profileImage')}
                            disabled={uploadingImage}
                            showPreview={true}
                            selectedFile={selectedImage}
                            onRemove={handleRemoveImage}
                        />
                        {uploadError && <div style={{ color: 'red', fontSize: 14 }}>{uploadError}</div>}
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? t('saving') : t('saveChanges')}
                        </Button>
                    </div>
                </DropDown>
            </form>
        </div>
    );
};

export default UpdateProfile;