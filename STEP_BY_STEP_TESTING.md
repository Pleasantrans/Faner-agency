# 🧪 STEP-BY-STEP TESTING GUIDE

**Server**: http://localhost:3003/ht  
**Login**: fanerlink@gmail.com  
**Date**: December 6, 2024

---

## ✅ **TEST 1: LANDING PAGE** (`/ht`)

### **Open:**
```
http://localhost:3003/ht
```

### **What You Should See:**
- ✅ Hero section with gradient background
- ✅ "FANER AGENCY" logo/title
- ✅ "Marketing AI Platform" subtitle
- ✅ Call-to-Action buttons (Start Free Trial, Sign In)
- ✅ Features section (3 columns with icons)
- ✅ Pricing section (3 tiers)
- ✅ Language switcher (HT/EN/ES)

### **Test Actions:**
1. ✅ Scroll down - all sections load
2. ✅ Click language switcher - changes to EN/ES
3. ✅ Hover over buttons - they change color
4. ✅ Mobile responsive - resize window
5. ✅ Click "Start Free Trial" - goes to `/ht/auth/register`
6. ✅ Click "Sign In" - goes to `/ht/auth/login`

### **Expected Results:**
- ✅ Page loads in < 2 seconds
- ✅ All images/icons display
- ✅ Text is readable and properly formatted
- ✅ Gradient background looks smooth
- ✅ No console errors (F12 > Console)

---

## ✅ **TEST 2: LOGIN PAGE** (`/ht/auth/login`)

### **Open:**
```
http://localhost:3003/ht/auth/login
```

### **What You Should See:**
- ✅ Login form with 2 fields (Email, Password)
- ✅ "Antre" (Enter) button
- ✅ "Sonje M" (Remember Me) checkbox
- ✅ "Bliye password?" (Forgot password?) link
- ✅ "Pa gen kont? Kreye youn" (Don't have an account? Create one)
- ✅ Password visibility toggle (eye icon)

### **Test Actions:**

#### **Test 2.1: Invalid Login**
1. Enter email: `test@example.com`
2. Enter password: `wrongpassword`
3. Click "Antre"
4. Expected: ❌ Error message "Invalid login credentials"

#### **Test 2.2: Valid Login**
1. Enter email: `fanerlink@gmail.com`
2. Enter password: `[your password]`
3. Click "Antre"
4. Expected: ✅ Redirects to `/ht/client/dashboard` or `/ht/super-admin/dashboard`

#### **Test 2.3: Password Visibility**
1. Type password
2. Click eye icon
3. Expected: ✅ Password becomes visible
4. Click again
5. Expected: ✅ Password becomes hidden

#### **Test 2.4: Form Validation**
1. Leave email empty
2. Click "Antre"
3. Expected: ✅ Browser validation message
4. Fill email, leave password empty
5. Click "Antre"
6. Expected: ✅ Browser validation message

### **Expected Results:**
- ✅ Form looks professional
- ✅ All links work
- ✅ Login succeeds with correct credentials
- ✅ Error shows with wrong credentials
- ✅ No console errors

---

## ✅ **TEST 3: CLIENT DASHBOARD** (`/ht/client/dashboard`)

**Note**: You must be logged in first!

### **Open:**
```
http://localhost:3003/ht/client/dashboard
```

### **What You Should See:**

#### **Layout:**
- ✅ Sidebar (left) with navigation menu
- ✅ Header (top) with language selector & logout
- ✅ Main content area
- ✅ FANER AGENCY logo in sidebar

#### **Dashboard Content:**
- ✅ 4 KPI cards at top (Posts, Leads, Revenue, etc.)
- ✅ Performance chart (line/area chart)
- ✅ Platform distribution (pie chart)
- ✅ AI suggestions section
- ✅ Quick action buttons
- ✅ Top products panel

### **Test Actions:**

#### **Test 3.1: Sidebar Navigation**
1. Click each menu item:
   - ✅ Dashboard
   - ✅ Content
   - ✅ Products
   - ✅ Leads
   - ✅ Funnels
   - ✅ Calendar (NEW!)
   - ✅ Team (NEW!)
   - ✅ Analytics
   - ✅ Settings
   - ✅ Profile
2. Expected: Each page loads without errors

#### **Test 3.2: Header**
1. Click language selector
2. Change to EN
3. Expected: ✅ All text changes to English
4. Change to ES
5. Expected: ✅ All text changes to Spanish
6. Change back to HT

#### **Test 3.3: Logout**
1. Click "Logout" button
2. Expected: ✅ Redirects to `/ht/auth/login`

#### **Test 3.4: Charts**
1. Scroll to charts section
2. Expected: ✅ Charts render smoothly
3. Hover over chart
4. Expected: ✅ Tooltip appears with data

#### **Test 3.5: Quick Actions**
1. Click "Jenere Kontni" button
2. Expected: ✅ Navigates to Content page
3. Go back to dashboard
4. Click other quick action buttons
5. Expected: ✅ Each navigates to correct page

### **Expected Results:**
- ✅ Dashboard loads in < 2 seconds
- ✅ All KPI cards show numbers
- ✅ Charts are interactive
- ✅ Navigation works smoothly
- ✅ No console errors

---

## ✅ **TEST 4: ALL FEATURE PAGES**

### **Test 4.1: CONTENT GENERATION** (`/ht/client/content`)

#### **Open:**
```
http://localhost:3003/ht/client/content
```

#### **What You Should See:**
- ✅ 6 content templates (TikTok, Instagram, Facebook, LinkedIn, Email, Carousel)
- ✅ Form with fields:
  - Product/Topic
  - Tone selector (Casual, Professional, Funny, Inspirational)
  - Language selector (HT, EN, ES)
- ✅ "Jenere Kontni AI" button
- ✅ Preview area
- ✅ Copy to clipboard button
- ✅ Save button
- ✅ History tab

#### **Test Actions:**
1. Select "TikTok Script" template
2. Enter topic: "organic skincare"
3. Select tone: "Professional"
4. Click "Jenere Kontni AI"
5. Expected: ✅ Loading state, then content appears in preview
6. Click "Copy to clipboard"
7. Expected: ✅ Success message
8. Click "Save"
9. Expected: ✅ Saved to database confirmation
10. Switch to "History" tab
11. Expected: ✅ See saved content

---

### **Test 4.2: PRODUCT RESEARCH** (`/ht/client/products`)

#### **Open:**
```
http://localhost:3003/ht/client/products
```

#### **What You Should See:**
- ✅ Search form with:
  - Keywords input
  - Platform selector (TikTok, Amazon, Google, All)
  - "Scan Now" button
- ✅ 4 Stats KPIs
- ✅ Filters (Search, Platform, Sort)
- ✅ Product cards with scores
- ✅ External links

#### **Test Actions:**
1. Enter keywords: "gadgets"
2. Select platform: "All"
3. Click "Scan Now"
4. Expected: ✅ Loading state, then products appear
5. Use search filter
6. Expected: ✅ Results update instantly
7. Change sort order
8. Expected: ✅ Products re-sort
9. Click "Anrejistre" on a product
10. Expected: ✅ Saved confirmation
11. Click external link
12. Expected: ✅ Opens in new tab

---

### **Test 4.3: LEADS MANAGEMENT** (`/ht/client/leads`)

#### **Open:**
```
http://localhost:3003/ht/client/leads
```

#### **What You Should See:**
- ✅ 4 Stats KPIs (Total, New, Converted, Conversion Rate)
- ✅ Search & filters
- ✅ Status filter dropdown
- ✅ "Export CSV" button
- ✅ "Add Lead" button
- ✅ Leads list with:
  - Name, email, phone
  - Status badges
  - Score
  - Source
  - Action buttons

#### **Test Actions:**
1. Use search to find a lead
2. Expected: ✅ Results filter
3. Filter by status
4. Expected: ✅ Only matching leads show
5. Click "Export CSV"
6. Expected: ✅ CSV file downloads
7. Open CSV in Excel/Google Sheets
8. Expected: ✅ Data is formatted correctly
9. Click "Add Lead"
10. Expected: ✅ Modal/form opens
11. Click view/email buttons on a lead
12. Expected: ✅ Actions work

---

### **Test 4.4: FUNNELS** (`/ht/client/funnels`)

#### **Open:**
```
http://localhost:3003/ht/client/funnels
```

#### **What You Should See:**
- ✅ 5 Stats KPIs
- ✅ "Create New Funnel" button
- ✅ Funnel cards with:
  - Name & type
  - Status
  - Views, conversions, rate
  - Action buttons

#### **Test Actions:**
1. View funnel stats
2. Expected: ✅ Numbers display correctly
3. Click "Create New Funnel"
4. Expected: ✅ Modal/page opens
5. Click view/edit/delete on a funnel
6. Expected: ✅ Actions work

---

### **Test 4.5: CALENDAR** (NEW!) (`/ht/client/calendar`)

#### **Open:**
```
http://localhost:3003/ht/client/calendar
```

#### **What You Should See:**
- ✅ Full month calendar view
- ✅ Navigation (Previous/Next month)
- ✅ Current month/year display
- ✅ "Add Content" button
- ✅ Content items on dates (colored dots)
- ✅ Legend (Scheduled, Published, Draft)

#### **Test Actions:**
1. Navigate to next month
2. Expected: ✅ Calendar updates
3. Click on a date with content
4. Expected: ✅ Shows content details below
5. Click on empty date
6. Expected: ✅ Shows "No content scheduled"
7. Click "Add Content"
8. Expected: ✅ Modal opens

---

### **Test 4.6: TEAM COLLABORATION** (NEW!) (`/ht/client/team`)

#### **Open:**
```
http://localhost:3003/ht/client/team
```

#### **What You Should See:**
- ✅ 4 Stats KPIs (Total, Active, Pending, Admins)
- ✅ "Invite Member" button
- ✅ Team members list with:
  - Avatar
  - Name, email
  - Role badge
  - Status badge
  - Action buttons
- ✅ Permissions guide section

#### **Test Actions:**
1. Click "Invite Member"
2. Expected: ✅ Modal opens
3. Fill email & select role
4. Click "Send Invitation"
5. Expected: ✅ Success message
6. View team members
7. Expected: ✅ All members display
8. Click edit/delete on a member
9. Expected: ✅ Actions work (except for Owner)

---

### **Test 4.7: SETTINGS** (`/ht/client/settings`)

#### **Open:**
```
http://localhost:3003/ht/client/settings
```

#### **What You Should See:**
- ✅ Appearance section (Theme toggle)
- ✅ Notifications section (toggles)
- ✅ API & Integrations section
- ✅ Billing section
- ✅ Security section (2FA)
- ✅ "Save Changes" button

#### **Test Actions:**
1. Click theme toggle (Light/Dark/System)
2. Expected: ✅ Theme changes immediately
3. Toggle notifications
4. Expected: ✅ Checkboxes work
5. Click "Save Changes"
6. Expected: ✅ Success message
7. Refresh page
8. Expected: ✅ Settings persist

---

### **Test 4.8: PROFILE** (`/ht/client/profile`)

#### **Open:**
```
http://localhost:3003/ht/client/profile
```

#### **What You Should See:**
- ✅ Full name input
- ✅ Email input (read-only)
- ✅ Workspace input (read-only)
- ✅ Change password section
- ✅ "Save Changes" button

#### **Test Actions:**
1. Edit full name
2. Click "Save Changes"
3. Expected: ✅ Success message
4. Try to change password
5. Enter new password twice
6. Click "Change Password"
7. Expected: ✅ Success or validation error

---

### **Test 4.9: ANALYTICS** (`/ht/client/analytics`)

#### **Open:**
```
http://localhost:3003/ht/client/analytics
```

#### **What You Should See:**
- ✅ 4 KPI cards
- ✅ Content Activity chart (bar chart)
- ✅ Platform Performance chart (pie chart)
- ✅ Lead Conversion chart
- ✅ All charts are interactive

#### **Test Actions:**
1. Hover over charts
2. Expected: ✅ Tooltips appear
3. Check that all charts render
4. Expected: ✅ No errors, smooth animations

---

## 🎯 **FINAL CHECKLIST**

### **After Testing All Pages:**

- [ ] All pages load without errors
- [ ] All navigation works
- [ ] All forms submit correctly
- [ ] All charts render
- [ ] All buttons are clickable
- [ ] Theme switching works
- [ ] Language switching works
- [ ] No console errors (check F12)
- [ ] Mobile responsive (resize window)
- [ ] Fast load times (< 2s per page)

---

## 🐛 **IF YOU FIND BUGS:**

**Document them like this:**
```
Page: /ht/client/content
Issue: Button not clickable
Steps: 1. Click template, 2. Click generate
Expected: Content generates
Actual: Nothing happens
Console: [Copy error from F12 console]
```

---

## ✅ **IF EVERYTHING WORKS:**

**CONGRATULATIONS! Your platform is 100% functional!** 🎊

**Next steps:**
1. Configure API keys (OpenAI, Stripe)
2. Test with real data
3. Deploy to production
4. LAUNCH! 🚀

---

**Platform la fonksyone! Ou ka lanse l kounye a! 💪🔥**

