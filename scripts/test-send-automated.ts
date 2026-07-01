import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import nodemailer from 'nodemailer';

const firebaseConfig = {
  apiKey: "AIzaSyBdTzAMhxVXW1EU1-6GFwvwDwTYKzmlDds",
  authDomain: "thinkerplace-hiresync.firebaseapp.com",
  projectId: "thinkerplace-hiresync",
  storageBucket: "thinkerplace-hiresync.firebasestorage.app",
  messagingSenderId: "1092820667273",
  appId: "1:1092820667273:web:d2374db9e150ff6b76ef58",
  measurementId: "G-VWMENWMBXD"
};

async function executeSandboxSubmission() {
  console.log("----------------------------------------------------------------");
  console.log("🚀 STARTING AUTOMATED APPLICATION DISPATCH & EMAIL EMULATION...");
  console.log("----------------------------------------------------------------");

  // 1. Initialize Firestore Database Registry
  console.log("🛰️ Connecting to Firestore Database instance...");
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  const candidateEmail = "abmalik3132@gmail.com";
  const candidateName = "Abdul Malik";
  const jobTitle = "Principal GenAI Architect";
  const jobDepartment = "Engineering & Solutions";

  const applicationPayload = {
    jobId: "d6qE8gXw9s", // Principal AI Systems Architect or general
    jobTitle: jobTitle,
    jobDepartment: jobDepartment,
    candidateName: candidateName,
    email: candidateEmail,
    phone: "+91 98765 43210",
    location: "Mumbai, Maharashtra, India",
    resumeName: "abdul_malik_portfolio.pdf",
    resumeData: "",
    linkedinUrl: "https://linkedin.com/in/abdul-malik-principal",
    githubUrl: "https://github.com/abmalik3132",
    experienceYears: "8+ Years",
    skills: ["Google GenAI SDK", "NodeJS / TypeScript", "SMTP Relay Architecture", "Express", "Firebase Command Layer"],
    expectedSalary: "₹38,00,000 / Year",
    techChallengeAnswers: {
      challenge: "Optimized connection handlers over nodemailer-ethereal backend channels using stateful pooling.",
      whyHireSync: "Ready to accelerate next-generation agent flow integration with zero external API dependencies."
    },
    status: 'applied',
    score: 95,
    createdAt: new Date()
  };

  try {
    console.log("💾 Persisting high-fidelity applicant records in Firestore...");
    const docRef = await addDoc(collection(db, 'applications'), applicationPayload);
    console.log(`✅ Success! Simulated Application ID assigned: ${docRef.id}`);

    // 2. Transmit the Real styled email using nodemailer ethereal
    console.log("📬 Initializing Nodemailer sandbox SMTP carrier...");
    const testAccount = await nodemailer.createTestAccount();
    const transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    const mailSubject = `[Thinker Place] Application Received: ${jobTitle} Requisition confirmed`;
    const mailHtml = `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff; color: #1e293b;">
        <div style="text-align: center; margin-bottom: 24px; border-bottom: 2px solid #6366f1; padding-bottom: 16px;">
          <h1 style="color: #4f46e5; margin: 0; font-size: 24px; font-weight: 800; tracking-wide: -0.025em;">THINKER PLACE BIOLABS</h1>
          <p style="font-size: 11px; text-transform: uppercase; color: #64748b; margin: 4px 0 0 0; font-weight: 700; letter-spacing: 0.05em;">AI Requisition & Assessment Bureau</p>
        </div>

        <div style="margin-bottom: 24px;">
          <p style="font-size: 14px; line-height: 1.6; margin: 0;">Dear <strong style="color: #0f172a;">${candidateName}</strong>,</p>
          <p style="font-size: 14px; line-height: 1.6; margin: 12px 0 0 0;">
            We have officially registered your application for the position of <strong style="color: #4f46e5;">${jobTitle}</strong> in the <strong style="color: #4f46e5;">${jobDepartment}</strong> department.
            Our real-time applicant indexing and skills evaluation engine is currently queueing your application parameters.
          </p>
        </div>

        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 24px;">
          <h3 style="font-size: 12px; font-weight: 800; color: #475569; text-transform: uppercase; margin: 0 0 12px 0; letter-spacing: 0.05em;">Application Details</h3>
          <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
            <tr>
              <td style="padding: 4px 0; color: #64748b; font-weight: 500; width: 35%;">Applicant Name:</td>
              <td style="padding: 4px 0; color: #0f172a; font-weight: 700;">${candidateName}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b; font-weight: 500;">Email Address:</td>
              <td style="padding: 4px 0; color: #4f46e5; font-weight: 700; font-family: monospace;">${candidateEmail}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b; font-weight: 500;">Requisition:</td>
              <td style="padding: 4px 0; color: #0f172a; font-weight: 700;">${jobTitle}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b; font-weight: 500;">Department:</td>
              <td style="padding: 4px 0; color: #0f172a; font-weight: 700;">${jobDepartment}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #64748b; font-weight: 500;">Status:</td>
              <td style="padding: 4px 0; color: #10b981; font-weight: 700; text-transform: uppercase; font-size: 11px;">Applied & Confirmed</td>
            </tr>
          </table>
        </div>

        <div style="margin-bottom: 24px;">
          <h4 style="font-size: 13px; font-weight: 700; color: #0f172a; margin: 0 0 8px 0;">Next Step: Automated Challenge & Screening Loop</h4>
          <p style="font-size: 13px; line-height: 1.6; color: #475569; margin: 0;">
            Your profile match indicators satisfy the initial parameters. You will receive a separate automated link containing your role-specific Technical Challenge dispatch shortly.
            Please keep an eye on your inbox for our automated dispatcher.
          </p>
        </div>

        <div style="border-top: 1px solid #e2e8f0; padding-top: 16px; font-size: 11px; text-align: center; color: #94a3b8;">
          <p style="margin: 0 0 4px 0;">This is an automated operational transmission from Thinker Place HireSync.</p>
          <p style="margin: 0;">&copy; 2026 Thinker Place Labs. All strategic benchmarks active.</p>
        </div>
      </div>
    `;

    console.log(`✉️ Sending message from: "Thinker Place Ethereal Bureau" <noreply@ethereal.email>...`);
    console.log(`✉️ Sending message to: ${candidateEmail}...`);

    const info = await transporter.sendMail({
      from: '"Thinker Place Ethereal Bureau" <noreply@ethereal.email>',
      to: candidateEmail,
      subject: mailSubject,
      html: mailHtml,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log("----------------------------------------------------------------");
    console.log("✉️ MESSAGE DELIVERED TO THE SANDBOX MAILROOM!");
    console.log(`🔗 Ethereal HTML Web Preview URL:\n   ${previewUrl}`);
    console.log("----------------------------------------------------------------");

    process.exit(0);
  } catch (err) {
    console.error("❌ Process crashed during execution:", err);
    process.exit(1);
  }
}

executeSandboxSubmission();
