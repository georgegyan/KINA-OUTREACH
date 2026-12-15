import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  HeartHandshake,
  ShieldCheck,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { supabase } from '../lib/supabase'

const initialForm = {
  fullName: '',
  gender: '',
  whatsapp: '',
  otherContact: '',
  occupation: '',
  programme: '',
  languages: '',
  church: '',
  churchRole: '',
  previousOutreach: '',
  lastParticipation: '',
  expectations: '',
  holySpirit: '',
  medicalCondition: '',
  medicalDetails: '',
  foodAllergy: '',
  allergyDetails: '',
  emergencyName: '',
  emergencyContact: '',
  departureLocation: '',
}

const sections = [
  'Personal Information',
  'Spiritual Background',
  'Health & Emergency',
  'Transportation & Review',
]

const requiredFields = [
  ['fullName', 'gender', 'whatsapp', 'occupation', 'languages'],
  [
    'church',
    'churchRole',
    'previousOutreach',
    'expectations',
    'holySpirit',
  ],
  [
    'medicalCondition',
    'foodAllergy',
    'emergencyName',
    'emergencyContact',
  ],
  ['departureLocation'],
]

const inputClass = (errors, field) =>
  `w-full rounded-lg border ${
    errors[field] ? 'border-red-500' : 'border-gray-200'
  } bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-700 focus:ring-2 focus:ring-green-100`

const FieldError = ({ name, errors }) =>
  errors[name] ? (
    <p className="mt-1 text-xs text-red-600">{errors[name]}</p>
  ) : null

const Input = ({
  label,
  name,
  placeholder,
  type = 'text',
  required = false,
  form,
  errors,
  updateField,
}) => (
  <div>
    <label className="mb-2 block text-sm font-semibold text-gray-700">
      {label}
      {required && <span className="text-red-500"> *</span>}
    </label>
    <input
      type={type}
      name={name}
      value={form[name]}
      onChange={updateField}
      placeholder={placeholder}
      className={inputClass(errors, name)}
    />
    <FieldError name={name} errors={errors} />
  </div>
)

const TextArea = ({
  label,
  name,
  placeholder,
  required = false,
  form,
  errors,
  updateField,
}) => (
  <div>
    <label className="mb-2 block text-sm font-semibold text-gray-700">
      {label}
      {required && <span className="text-red-500"> *</span>}
    </label>
    <textarea
      name={name}
      value={form[name]}
      onChange={updateField}
      placeholder={placeholder}
      rows={4}
      className={`${inputClass(errors, name)} resize-y`}
    />
    <FieldError name={name} errors={errors} />
  </div>
)

const Select = ({
  label,
  name,
  options,
  required = false,
  form,
  errors,
  updateField,
}) => (
  <div>
    <label className="mb-2 block text-sm font-semibold text-gray-700">
      {label}
      {required && <span className="text-red-500"> *</span>}
    </label>
    <select
      name={name}
      value={form[name]}
      onChange={updateField}
      className={inputClass(errors, name)}
    >
      <option value="">Select an option</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
    <FieldError name={name} errors={errors} />
  </div>
)

const Radio = ({ label, name, options = ['Yes', 'No'], form, errors, updateField }) => (
  <div>
    <p className="mb-3 text-sm font-semibold text-gray-700">
      {label} <span className="text-red-500">*</span>
    </p>
    <div className="flex flex-wrap gap-3">
      {options.map((option) => (
        <label
          key={option}
          className={`flex cursor-pointer items-center gap-2 rounded-lg border px-5 py-3 text-sm transition ${
            form[name] === option
              ? 'border-green-700 bg-green-50 text-green-900'
              : 'border-gray-200 bg-white text-gray-700 hover:border-green-300'
          }`}
        >
          <input
            type="radio"
            name={name}
            value={option}
            checked={form[name] === option}
            onChange={updateField}
            className="accent-green-800"
          />
          {option}
        </label>
      ))}
    </div>
    <FieldError name={name} errors={errors} />
  </div>
)

function Register() {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionError, setSubmissionError] = useState('')

  const updateField = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === 'previousOutreach' && value === 'No'
        ? { lastParticipation: '' }
        : {}),
      ...(name === 'medicalCondition' && value === 'No'
        ? { medicalDetails: '' }
        : {}),
      ...(name === 'foodAllergy' && value === 'No'
        ? { allergyDetails: '' }
        : {}),
    }))

    setErrors((previous) => ({
      ...previous,
      [name]: '',
    }))
  }

  const validateStep = () => {
    const newErrors = {}
    const phoneRegex = /^(?:\+233|0)(?:2[0-9]|5[0-9])\d{7}$/

    requiredFields[step].forEach((field) => {
      if (!form[field].trim()) {
        newErrors[field] = 'This field is required.'
      }
    })

    if (step === 0) {
      if (
        form.whatsapp &&
        !phoneRegex.test(form.whatsapp.replace(/[\s-]/g, ''))
      ) {
        newErrors.whatsapp = 'Enter a valid Ghanaian mobile number.'
      }
    }

    if (step === 1 && form.previousOutreach === 'Yes') {
      if (!form.lastParticipation.trim()) {
        newErrors.lastParticipation = 'Please provide the year.'
      } else if (
        !/^\d{4}$/.test(form.lastParticipation) ||
        Number(form.lastParticipation) < 2015 ||
        Number(form.lastParticipation) > 2026
      ) {
        newErrors.lastParticipation = 'Enter a valid year within the past 11 years.'
      }
    }

    if (step === 2) {
      if (form.medicalCondition === 'Yes' && !form.medicalDetails.trim()) {
        newErrors.medicalDetails = 'Please specify the medical condition.'
      }

      if (form.foodAllergy === 'Yes' && !form.allergyDetails.trim()) {
        newErrors.allergyDetails = 'Please specify the food allergy.'
      }

      if (
        form.emergencyContact &&
        !phoneRegex.test(form.emergencyContact.replace(/[\s-]/g, ''))
      ) {
        newErrors.emergencyContact =
          'Enter a valid Ghanaian mobile number.'
      }
    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  const nextStep = () => {
    if (!validateStep()) return

    setStep((previous) => Math.min(previous + 1, 3))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const previousStep = () => {
    setStep((previous) => Math.max(previous - 1, 0))
    setErrors({})
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!validateStep()) return

    setIsSubmitting(true)
    setSubmissionError('')

    // Map the form's JavaScript field names to the Supabase table columns.
    const registration = {
      full_name: form.fullName.trim(),
      gender: form.gender,
      whatsapp: form.whatsapp.trim(),
      other_contact: form.otherContact.trim() || null,
      occupation: form.occupation.trim(),
      programme: form.programme.trim() || null,
      languages: form.languages.trim(),
      church: form.church.trim(),
      church_role: form.churchRole.trim(),
      previous_outreach: form.previousOutreach,
      last_participation: form.lastParticipation.trim() || null,
      expectations: form.expectations.trim(),
      holy_spirit: form.holySpirit,
      medical_condition: form.medicalCondition,
      medical_details:
        form.medicalCondition === 'Yes' ? form.medicalDetails.trim() : null,
      food_allergy: form.foodAllergy,
      allergy_details:
        form.foodAllergy === 'Yes' ? form.allergyDetails.trim() : null,
      emergency_name: form.emergencyName.trim(),
      emergency_contact: form.emergencyContact.trim(),
      departure_location: form.departureLocation,
    }

    try {
      const { error } = await supabase
        .from('registrations')
        .insert([registration])

      if (error) throw error

      setSubmitted(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      console.error('Registration submission failed:', error)
      setSubmissionError(
        error.message ||
          'We could not submit your registration. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <>
        <Navbar />

        <main className="flex min-h-[75vh] items-center justify-center px-5 py-16">
          <div className="w-full max-w-xl rounded-2xl border border-green-100 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-800">
              <Check size={34} />
            </div>

            <h1 className="mt-6 text-2xl font-bold text-green-950">
              Registration submitted successfully!
            </h1>

            <p className="mt-4 leading-7 text-gray-600">
              Thank you for registering for KINA Outreach.
              Your information has been received and saved successfully.
            </p>

            <button
              type="button"
              onClick={() => {
                setSubmitted(false)
                setStep(0)
                setForm(initialForm)
                setErrors({})
                setSubmissionError('')
              }}
              className="mt-8 rounded-lg bg-green-800 px-6 py-3 font-semibold text-white hover:bg-green-900"
            >
              Review My Information
            </button>
          </div>
        </main>

        <Footer />
      </>
    )
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#F6F9F6] px-4 py-12 md:px-6">
        <div className="mx-auto max-w-3xl">
          <div className="mb-9 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-green-800 text-white">
              <HeartHandshake size={28} />
            </div>

            <p className="mt-5 text-sm font-bold uppercase tracking-[0.2em] text-green-700">
              KINA Outreach
            </p>

            <h1 className="mt-3 text-3xl font-bold text-green-950 md:text-4xl">
              Participant Registration
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Please provide accurate information in all
              the sections below.
            </p>
          </div>

          <div className="mb-7 rounded-xl border border-green-100 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-green-950">
                Step {step + 1} of 4
              </p>

              <p className="text-xs font-medium text-gray-500">
                {Math.round(((step + 1) / 4) * 100)}% completed
              </p>
            </div>

            <div className="mt-4 flex gap-2">
              {sections.map((section, index) => (
                <div
                  key={section}
                  className={`h-2 flex-1 rounded-full ${
                    index <= step ? 'bg-green-700' : 'bg-gray-200'
                  }`}
                />
              ))}
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2">
              {sections.map((section, index) => (
                <p
                  key={section}
                  className={`text-center text-[10px] font-medium md:text-xs ${
                    index === step ? 'text-green-800' : 'text-gray-400'
                  }`}
                >
                  {section}
                </p>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm md:p-9"
          >
            {submissionError && (
              <div
                role="alert"
                className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800"
              >
                <p className="font-semibold">Registration was not submitted.</p>
                <p>{submissionError}</p>
                <p className="mt-1">
                  Your information is still on this form. Please check your
                  connection and try again.
                </p>
              </div>
            )}
            {/* STEP 1 */}
            {step === 0 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-green-950">
                    Personal Information & Contact Details
                  </h2>
                  <p className="mt-2 text-sm text-gray-500">
                    Tell us about yourself and how we can contact you.
                  </p>
                </div>

                <Input
                  label="Full Name"
                  name="fullName"
                  placeholder="Enter your full name"
                  required
                  form={form}
                  errors={errors}
                  updateField={updateField}
                />

                <Select
                  label="Gender"
                  name="gender"
                  options={['Male', 'Female']}
                  required
                  form={form}
                  errors={errors}
                  updateField={updateField}
                />

                <Input
                  label="WhatsApp Contact Number"
                  name="whatsapp"
                  placeholder="e.g. 0241234567"
                  type="tel"
                  required
                  form={form}
                  errors={errors}
                  updateField={updateField}
                />

                <Input
                  label="Other Contact Details"
                  name="otherContact"
                  placeholder="Alternative phone number or email (optional)"
                  form={form}
                  errors={errors}
                  updateField={updateField}
                />

                <Input
                  label="Profession / Career / Occupation"
                  name="occupation"
                  placeholder="e.g. Teacher, Engineer, Student"
                  required
                  form={form}
                  errors={errors}
                  updateField={updateField}
                />

                <Input
                  label="Programme of Study (if a student)"
                  name="programme"
                  placeholder="Enter your programme of study (if applicable)"
                  form={form}
                  errors={errors}
                  updateField={updateField}
                />

                <TextArea
                  label="Language(s) Spoken"
                  name="languages"
                  placeholder="e.g. English, Twi, Ewe, Ga"
                  required
                  form={form}
                  errors={errors}
                  updateField={updateField}
                />
              </div>
            )}

            {/* STEP 2 */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-green-950">
                    Spiritual Background & Outreach Involvement
                  </h2>
                  <p className="mt-2 text-sm text-gray-500">
                    Help us understand your church background and involvement.
                  </p>
                </div>

                <Input
                  label="Name of Church / Denomination"
                  name="church"
                  placeholder="Enter your church or denomination"
                  required
                  form={form}
                  errors={errors}
                  updateField={updateField}
                />

                <TextArea
                  label="Role or Department of Service in Your Local Church"
                  name="churchRole"
                  placeholder="e.g. Transport, Prayer, Bible Studies, Children's Service, Media, Secretariat"
                  required
                  form={form}
                  errors={errors}
                  updateField={updateField}
                />

                <Radio
                  label="Have you participated in any previous KINA Outreach?"
                  name="previousOutreach"
                  form={form}
                  errors={errors}
                  updateField={updateField}
                />

                {form.previousOutreach === 'Yes' && (
                  <Input
                    label="When was the last time you participated in a KINA Outreach within the past 11 years?"
                    name="lastParticipation"
                    placeholder="Enter year (e.g. 2024)"
                    type="number"
                    required
                    form={form}
                    errors={errors}
                    updateField={updateField}
                  />
                )}

                <TextArea
                  label="What are your expectations for this outreach?"
                  name="expectations"
                  placeholder="Share your expectations..."
                  required
                  form={form}
                  errors={errors}
                  updateField={updateField}
                />

                <Radio
                  label="Have you been baptized in the Holy Spirit, with the evidence of speaking in tongues?"
                  name="holySpirit"
                  form={form}
                  errors={errors}
                  updateField={updateField}
                />
              </div>
            )}

            {/* STEP 3 */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-green-950">
                    Health, Safety & Emergency Information
                  </h2>
                  <p className="mt-2 text-sm text-gray-500">
                    This information helps organizers prepare for your safety.
                    Please provide accurate details.
                  </p>
                </div>

                <Radio
                  label="Do you have any medical condition we should be aware of?"
                  name="medicalCondition"
                  form={form}
                  errors={errors}
                  updateField={updateField}
                />

                {form.medicalCondition === 'Yes' && (
                  <TextArea
                    label="Please specify your medical condition"
                    name="medicalDetails"
                    placeholder="Describe the medical condition..."
                    required
                    form={form}
                    errors={errors}
                    updateField={updateField}
                  />
                )}

                <Radio
                  label="Do you have any food allergies we should be aware of?"
                  name="foodAllergy"
                  form={form}
                  errors={errors}
                  updateField={updateField}
                />

                {form.foodAllergy === 'Yes' && (
                  <TextArea
                    label="Please specify your food allergies"
                    name="allergyDetails"
                    placeholder="List your food allergies..."
                    required
                    form={form}
                    errors={errors}
                    updateField={updateField}
                  />
                )}

                <div className="border-t border-gray-100 pt-6">
                  <h3 className="mb-5 font-bold text-green-950">
                    Emergency Contact
                  </h3>

                  <div className="space-y-5">
                    <Input
                      label="Name of Emergency Contact Person"
                      name="emergencyName"
                      placeholder="Enter contact person's full name"
                      required
                      form={form}
                      errors={errors}
                      updateField={updateField}
                    />

                    <Input
                      label="Contact Details of Emergency Contact Person"
                      name="emergencyContact"
                      placeholder="e.g. 0241234567"
                      type="tel"
                      required
                      form={form}
                      errors={errors}
                      updateField={updateField}
                    />
                  </div>
                </div>

                <div className="flex gap-3 rounded-lg bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                  <ShieldCheck size={20} className="mt-1 shrink-0" />
                  <p>
                    Your health and emergency information should be
                    handled confidentially and accessed only by
                    authorized outreach organizers.
                  </p>
                </div>
              </div>
            )}

            {/* STEP 4 */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-green-950">
                    Transportation & Final Review
                  </h2>
                  <p className="mt-2 text-sm text-gray-500">
                    Select your bus departure location and review your details.
                  </p>
                </div>

                <Select
                  label="From which location will you be boarding the bus on the day of departure for the outreach?"
                  name="departureLocation"
                  options={['Accra', 'Kumasi', 'Enchi']}
                  required
                  form={form}
                  errors={errors}
                  updateField={updateField}
                />

                <div className="border-t border-gray-100 pt-6">
                  <h3 className="mb-4 text-lg font-bold text-green-950">
                    Review Your Registration
                  </h3>

                  <div className="space-y-5">
                    {[
                      {
                        title: 'Personal Information',
                        fields: [
                          ['Full Name', 'fullName'],
                          ['Gender', 'gender'],
                          ['WhatsApp', 'whatsapp'],
                          ['Other Contact', 'otherContact'],
                          ['Occupation', 'occupation'],
                          ['Programme of Study', 'programme'],
                          ['Languages', 'languages'],
                        ],
                      },
                      {
                        title: 'Spiritual Background',
                        fields: [
                          ['Church', 'church'],
                          ['Church Role', 'churchRole'],
                          ['Previous Outreach', 'previousOutreach'],
                          ['Last Participation', 'lastParticipation'],
                          ['Expectations', 'expectations'],
                          ['Baptized in the Holy Spirit', 'holySpirit'],
                        ],
                      },
                      {
                        title: 'Health & Emergency',
                        fields: [
                          ['Medical Condition', 'medicalCondition'],
                          ['Medical Details', 'medicalDetails'],
                          ['Food Allergy', 'foodAllergy'],
                          ['Allergy Details', 'allergyDetails'],
                          ['Emergency Contact Name', 'emergencyName'],
                          ['Emergency Contact Number', 'emergencyContact'],
                        ],
                      },
                      {
                        title: 'Transportation',
                        fields: [
                          ['Departure Location', 'departureLocation'],
                        ],
                      },
                    ].map((group) => (
                      <div
                        key={group.title}
                        className="rounded-xl border border-gray-100 p-4"
                      >
                        <h4 className="mb-4 font-semibold text-green-900">
                          {group.title}
                        </h4>

                        <div className="space-y-3">
                          {group.fields.map(([label, field]) => (
                            <div
                              key={field}
                              className="flex flex-col justify-between gap-1 text-sm sm:flex-row"
                            >
                              <span className="text-gray-500">{label}</span>
                              <span className="font-medium text-gray-900 sm:max-w-[60%] sm:text-right">
                                {form[field] || 'Not provided'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="rounded-lg bg-green-50 p-4 text-sm leading-6 text-green-900">
                  Please check your information carefully before continuing.
                  You can return to any previous section to make corrections.
                </p>
              </div>
            )}

            {/* NAVIGATION */}
            <div className="mt-9 flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-between">
              {step > 0 ? (
                <button
                  type="button"
                  onClick={previousStep}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                >
                  <ArrowLeft size={17} />
                  Previous
                </button>
              ) : (
                <div />
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-800 px-7 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
                >
                  Continue
                  <ArrowRight size={17} />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-800 px-7 py-3 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? 'Submitting Registration...' : 'Submit Registration'}
                  {!isSubmitting && <Check size={18} />}
                </button>
              )}
            </div>

            <p className="mt-6 text-center text-xs text-gray-400">
              Fields marked with * are required.
            </p>
          </form>
        </div>
      </main>

      <Footer />
    </>
  )
}

export default Register

