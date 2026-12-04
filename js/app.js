const WEBHOOK_URL =
"http://localhost:5678/webhook/6b3a1403-37d9-42ca-a78f-762aa36fafc7";

const DOCUMENTS_URL =
"http://localhost:5678/webhook/d8559708-7eeb-4eab-a897-67a5fefb1c45";

const APPROVAL_URL =
"http://localhost:5678/webhook/4c8d228d-d238-4ccc-b916-5e83c71381e0";

const RISK_URL =
"http://localhost:5678/webhook/6d38c311-8d02-46d4-b86c-7103f3324e0f";

const SEARCH_URL =
"http://localhost:5678/webhook/07011cff-0ba6-431f-8df8-bdcc83177d7f";

const DASHBOARD_URL =
"http://localhost:5678/webhook/403b143f-9870-46dd-a569-273c89c236ad";

const uploadButton =
document.getElementById(
    "uploadButton"
);

const result =
document.getElementById(
    "result"
);

// Menyimpan state file terakhir bila terdeteksi duplikat
let pendingDuplicateUpload = null;

uploadButton.addEventListener(
    "click",
    () => uploadDocument(false)
);

const refreshQueue =
document.getElementById(
    "refreshQueue"
);

if (refreshQueue) {

    refreshQueue.addEventListener(
        "click",
        loadQueue
    );

}

async function uploadDocument(
    forceUpload = false
) {

    const fileInput =
    document.getElementById(
        "document"
    );

    let file = null;
    let documentHash = null;

    if (
        forceUpload &&
        pendingDuplicateUpload
    ) {

        file =
            pendingDuplicateUpload.file;

        documentHash =
            pendingDuplicateUpload.documentHash;

    }
    else {

        if (
            fileInput.files.length === 0
        ) {

            result.innerHTML = `
                <div class="empty-state">
                    <h3>No File Selected</h3>
                    <p>Please select a PDF document.</p>
                </div>
            `;

            return;
        }

        file =
            fileInput.files[0];

        documentHash =
            await generateFileHash(
                file
            );

        console.log(
            "Document Hash:",
            documentHash
        );

    }

    const formData =
    new FormData();

    formData.append(
        "document",
        file
    );

    formData.append(
        "document_hash",
        documentHash
    );

    formData.append(
        "force_upload",
        String(Boolean(forceUpload))
    );

    result.innerHTML = `
        <div class="empty-state">
            <h3>
                ${forceUpload
                    ? "Re-uploading document..."
                    : "Processing document..."}
            </h3>
            <p>Please wait while AI processes your document.</p>
        </div>
    `;

    uploadButton.disabled = true;

    try {

        const response =
        await fetch(
            WEBHOOK_URL,
            {
                method: "POST",
                body: formData
            }
        );

        const rawData =
        await response.json();

        const data =
        Array.isArray(rawData)
            ? rawData[0]
            : rawData;

        console.log(
            "Upload Response:",
            data
        );

        const isDuplicateResponse =
            !forceUpload && (
                response.status === 409 ||
                data?.status === "duplicate_detected" ||
                data?.requires_confirmation === true ||
                data?.duplicate === true
            );

        if (isDuplicateResponse) {

            pendingDuplicateUpload = {
                file,
                documentHash
            };

            renderDuplicatePrompt(
                data,
                file.name,
                documentHash
            );

            return;
        }

        pendingDuplicateUpload = null;

        const docPayload =
            data?.document || data;

        renderDocument(
            docPayload
        );

        showToast(
            forceUpload
                ? "Duplicate document uploaded successfully"
                : "Document processed successfully"
        );

    }
    catch(error) {

        console.error(error);

        result.innerHTML = `
            <div class="empty-state">
                <h3>Upload Error</h3>
                <p>${error.message}</p>
            </div>
        `;

        showToast(
            error.message,
            "error"
        );

    }
    finally {

        uploadButton.disabled = false;

    }
}

function formatCurrency(val) {
    if (val === undefined || val === null || val === "") return "-";
    if (typeof val === "number") return `$${val.toLocaleString()}`;
    const cleaned = Number(String(val).replace(/[^0-9.-]+/g, ""));
    return Number.isNaN(cleaned) ? String(val) : `$${cleaned.toLocaleString()}`;
}

function formatDateTime(val) {
    if (!val) return "-";
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? String(val) : d.toLocaleString();
}

function renderDuplicatePrompt(
    data,
    fileName,
    documentHash
) {

    const existing =
        data?.existing_document ||
        data?.document ||
        data ||
        {};

    const existingName =
        existing.document_name ||
        existing.file_name ||
        data?.document_name ||
        fileName;

    const existingVendor =
        existing.vendor_name ||
        existing.vendor ||
        data?.vendor_name ||
        "-";

    const existingAmount =
        formatCurrency(
            existing.amount ??
            existing.total_amount ??
            data?.amount
        );

    const existingStatus =
        existing.status ||
        data?.document_status ||
        "-";

    const existingDate =
        formatDateTime(
            existing.uploaded_at ||
            existing.created_at ||
            data?.uploaded_at
        );

    const message =
        data?.message ||
        "Dokumen dengan hash ini sudah pernah diupload. Apakah Anda ingin tetap menguploadnya?";

    result.innerHTML = `

        <div class="duplicate-card">

            <div class="result-header">

                <h2>
                    ⚠️ Duplicate Document Detected
                </h2>

                <span class="duplicate-badge">
                    Already Exists
                </span>

            </div>

            <p class="duplicate-message">
                ${message}
            </p>
			
			<br>

            <div class="result-grid">

                <div class="info-card">
                    <div class="label">Existing Document</div>
                    <div class="value">${existingName}</div>
                </div>

                <div class="info-card">
                    <div class="label">Status & Uploaded At</div>
                    <div class="value">${existingStatus} • ${existingDate}</div>
                </div>

                <div class="info-card">
                    <div class="label">Vendor</div>
                    <div class="value">${existingVendor}</div>
                </div>

                <div class="info-card">
                    <div class="label">Amount</div>
                    <div class="value">${existingAmount}</div>
                </div>

            </div>

            <div class="hash-box">
                <div class="label">Document Hash (SHA-256)</div>
                <code>${data?.document_hash || existing.document_hash || documentHash}</code>
            </div>
			
			<br>

            <div class="duplicate-actions">

                <button
                    type="button"
                    class="approve-btn"
                    onclick="confirmForceUpload()"
                >
                    Yes, Upload Anyway
                </button>

                <button
                    type="button"
                    class="reject-btn"
                    onclick="cancelDuplicateUpload()"
                >
                    No, Cancel Upload
                </button>

            </div>

        </div>

    `;
}

function confirmForceUpload() {

    if (!pendingDuplicateUpload) {

        showToast(
            "No pending duplicate file found. Please select the file again.",
            "error"
        );

        return;
    }

    uploadDocument(true);
}

function cancelDuplicateUpload() {

    pendingDuplicateUpload = null;

    const fileInput =
    document.getElementById(
        "document"
    );

    if (fileInput) {
        fileInput.value = "";
    }

    result.innerHTML = `

        <div class="empty-state">

            <h3>
                Upload Cancelled
            </h3>

            <p>
                Duplicate document was not uploaded. Select another PDF to process.
            </p>

        </div>

    `;

    showToast(
        "Duplicate upload cancelled",
        "error"
    );
}

function renderDocument(document) {

    let recommendationClass =
        "manual-review";

    if (
        document.recommendation
        ?.toLowerCase()
        .includes("approve")
    ) {

        recommendationClass =
        "approve";
    }

    if (
        document.recommendation
        ?.toLowerCase()
        .includes("reject")
    ) {

        recommendationClass =
        "reject";
    }

    result.innerHTML = `

        <div class="result-header">

            <h2>
                ${document.document_name}
            </h2>

            <div>

                <span
                    class="document-badge"
                >
                    ${document.document_type}
                </span>

                <span
                    class="status-pending"
                >
                    ${document.status}
                </span>

            </div>

        </div>

        <div class="result-grid">

            <div class="info-card">

                <div class="label">
                    Vendor
                </div>

                <div class="value">
                    ${document.vendor_name}
                </div>

            </div>

            <div class="info-card">

                <div class="label">
                    Amount
                </div>

                <div class="value">
                    $${Number(
                        document.amount
                    ).toLocaleString()}
                </div>

            </div>

        </div>

        <div class="summary-box">

            <strong>
                Document Summary
            </strong>

            <br><br>

            ${document.summary}

        </div>

        <div
            class="recommendation ${recommendationClass}"
        >

            <strong>
                AI Recommendation
            </strong>

            <br><br>

            ${document.recommendation}

        </div>

    `;
}

function showTab(
    tabId,
    button
) {

    document
        .querySelectorAll(
            ".tab-content"
        )
        .forEach(tab => {

            tab.classList.remove(
                "active"
            );

        });

    document
        .querySelectorAll(
            ".tab-btn"
        )
        .forEach(btn => {

            btn.classList.remove(
                "active"
            );

        });

    document
        .getElementById(
            tabId
        )
        .classList.add(
            "active"
        );

    button.classList.add(
        "active"
    );

    if (
        tabId === "dashboardTab"
    ) {

        loadDashboard();

    }

    if (
        tabId === "queueTab"
    ) {

        loadQueue();

    }

}

async function loadQueue() {

    const container =
    document.getElementById(
        "documentsList"
    );

    container.innerHTML =
    "Loading documents...";

    try {

        const response =
        await fetch(
            DOCUMENTS_URL
        );

        const data =
        await response.json();

        console.log(
            "Queue Response:",
            data
        );

        const queueData =
            Array.isArray(data)
            ? data[0]
            : data;

        const documents =
            queueData?.documents || [];

        renderQueue(
            documents
        );

    }
    catch(error) {

        console.error(error);

        container.innerHTML =
            error.message;

    }
}

function renderQueue(
    documents
) {

    const container =
    document.getElementById(
        "documentsList"
    );

    if (
		!documents ||
		documents.length === 0
	) {

		container.innerHTML = `
			<div class="empty-state">

				<h3>
					No Pending Documents
				</h3>

				<p>
					All documents have already been processed.
				</p>

			</div>
		`;

		return;
	}

    container.innerHTML = "";

    documents.forEach(doc => {

		const riskAssessed =
			doc.risk_level &&
			doc.risk_score;

		const disabled =
			riskAssessed
			? ""
			: "disabled";

		const riskMessage =
			riskAssessed
			? ""
			: `
				<div class="risk-warning">

					Risk Assessment
					required before approval.

				</div>
			`;

		container.innerHTML += `

			<div class="document-item">

				<div class="document-title">

					${doc.document_name}

				</div>

				<div class="document-meta">

					Vendor:
					${doc.vendor_name}

					<br>

					Type:
					${doc.document_type}

					<br>

					Amount:
					$${Number(
						doc.amount
					).toLocaleString()}

					<br>

					Status:
					${doc.status}

					<br>

					Risk Level:
					${doc.risk_level || "Not Assessed"}

				</div>

				${riskMessage}

				<div class="document-actions">

					<button
						class="risk-btn"
						onclick="
							assessRisk(
								${doc.id}
							)
						"
					>
						Risk Assessment
					</button>

					<button
						class="approve-btn"
						${disabled}
						onclick="
							updateStatus(
								${doc.id},
								'Approved'
							)
						"
					>
						Approve
					</button>

					<button
						class="reject-btn"
						${disabled}
						onclick="
							updateStatus(
								${doc.id},
								'Rejected'
							)
						"
					>
						Reject
					</button>

				</div>

			</div>

		`;

	});
}

async function updateStatus(
    id,
    status
){

    try {

        const response =
        await fetch(
            APPROVAL_URL,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                    "application/json"
                },

                body:
                JSON.stringify({
                    id,
                    status
                })
            }
        );

        console.log(
            "Approval Status:",
            response.status
        );

        showToast(
            `Document ${status} successfully`
        );

        await loadQueue();

    }
    catch(error) {

        console.error(error);

        showToast(
            error.message,
            "error"
        );

    }
}

function showToast(
    message,
    type = "success"
) {

    const toast =
    document.getElementById(
        "toast"
    );

    if (!toast) {

        console.log(
            message
        );

        alert(
            message
        );

        return;
    }

    toast.innerText =
        message;

    toast.className =
        "toast";

    if (
        type === "error"
    ) {

        toast.classList.add(
            "error"
        );
    }

    toast.classList.add(
        "show"
    );

    setTimeout(() => {

        toast.classList.remove(
            "show"
        );

    }, 3000);
}

async function assessRisk(
    documentId
) {

    showTab(
        "riskTab",
        document.querySelectorAll(
            ".tab-btn"
        )[2]
    );

    const riskResult =
    document.getElementById(
        "riskResult"
    );

    riskResult.innerHTML =

    `
        Loading risk assessment
        for document ID:
        ${documentId}
    `;

    try {

        const response =
        await fetch(
            RISK_URL,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                    "application/json"
                },

                body:
                JSON.stringify({

                    document_id:
                    documentId

                })

            }
        );

        const data =
        await response.json();

        console.log(data);

        const riskData =
            Array.isArray(data)
            ? data[0]
            : data;

        let badgeClass =
            "risk-low";

        if (
            riskData.risk_level ===
            "Medium"
        ) {

            badgeClass =
            "risk-medium";
        }

        if (
            riskData.risk_level ===
            "High"
        ) {

            badgeClass =
            "risk-high";
        }

        riskResult.innerHTML = `

            <div class="risk-card">

                <h2>
                    ${riskData.document_name}
                </h2>

                <div
                    class="
                    risk-badge
                    ${badgeClass}
                    "
                >
                    ${riskData.risk_level} Risk
                </div>

                <div
                    class="risk-score"
                >

                    Risk Score

                    <h1>
                        ${riskData.risk_score}
                    </h1>

                    / 100

                </div>

                <div
                    class="risk-reason"
                >

                    <strong>
                        Risk Reason
                    </strong>

                    <br><br>

                    ${riskData.risk_reason}

                </div>

            </div>

        `;

    }
    catch(error) {

        console.error(
            error
        );

        riskResult.innerHTML =
            error.message;

    }
}

async function generateFileHash(
    file
) {

    const arrayBuffer =
        await file.arrayBuffer();

    const hashBuffer =
        await crypto.subtle.digest(
            "SHA-256",
            arrayBuffer
        );

    const hashArray =
        Array.from(
            new Uint8Array(
                hashBuffer
            )
        );

    return hashArray
        .map(byte =>
            byte
            .toString(16)
            .padStart(2, "0")
        )
        .join("");

}

const searchButton =
document.getElementById(
    "searchButton"
);

if (searchButton) {

    searchButton.addEventListener(
        "click",
        searchDocuments
    );
}

async function searchDocuments() {

    const prompt =
    document.getElementById(
        "searchPrompt"
    ).value.trim();

    const results =
    document.getElementById(
        "searchResults"
    );

    if (!prompt) {

        results.innerHTML =
        "Please enter a search request.";

        return;
    }

    results.innerHTML =
    "Searching documents...";

    try {

        const response =
        await fetch(
            SEARCH_URL,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                    "application/json"
                },

                body:
                JSON.stringify({

                    query:
                    prompt

                })

            }
        );

        const rawData =
        await response.json();

        const data =
            Array.isArray(rawData)
            ? rawData[0]
            : rawData;

        console.log(
            "Search Response:",
            data
        );

        renderSearchResults(
            data.documents || []
        );

    }
    catch(error){

        console.error(error);

        results.innerHTML =
            error.message;
    }
}

function renderSearchResults(
    documents
){

    const results =
    document.getElementById(
        "searchResults"
    );

    if (
        !documents ||
        documents.length === 0
    ) {

        results.innerHTML =
        `
            <div class="empty-state">

                <h3>
                    No Documents Found
                </h3>

                <p>
                    No matching records were found.
                </p>

            </div>
        `;

        return;
    }

    results.innerHTML = "";

    documents.forEach(doc => {

        let statusClass =
        "search-pending";

        if (
            doc.status === "Approved"
        ) {

            statusClass =
            "search-approved";
        }

        if (
            doc.status === "Rejected"
        ) {

            statusClass =
            "search-rejected";
        }

        results.innerHTML += `

        <div class="search-result-card">

            <h3>

                ${doc.document_name}

            </h3>

            <div>

                <span
                    class="
                    search-badge
                    ${statusClass}
                    "
                >
                    ${doc.status}
                </span>

            </div>

            <br>

            Vendor:
            ${doc.vendor_name}

            <br>

            Type:
            ${doc.document_type}

            <br>

            Amount:
            $${Number(
                doc.amount
            ).toLocaleString()}

            <br>

            Risk:
            ${doc.risk_level || '-'}

        </div>

        `;
    });
}

async function loadDashboard() {

    try {

        const response =
        await fetch(
            DASHBOARD_URL
        );

        const data =
        await response.json();

        console.log(
            "Dashboard Response:",
            data
        );

        const payload =
            Array.isArray(data)
            ? data[0]
            : data;

        const dashboard =
            payload.dashboard;

        document.getElementById(
            "totalDocuments"
        ).innerText =
        dashboard.totalDocuments;

        document.getElementById(
            "pendingDocuments"
        ).innerText =
        dashboard.pending;

        document.getElementById(
            "approvedDocuments"
        ).innerText =
        dashboard.approved;

        document.getElementById(
            "rejectedDocuments"
        ).innerText =
        dashboard.rejected;

        document.getElementById(
            "duplicateDocuments"
        ).innerText =
        dashboard.duplicateCount;

        document.getElementById(
            "highRiskDocuments"
        ).innerText =
        dashboard.highRisk;

        renderDistribution(
            "typeDistribution",
            payload.typeDistribution
        );

        renderDistribution(
            "riskDistribution",
            payload.riskDistribution
        );

    }
    catch(error){

        console.error(error);

    }
}

function renderDistribution(
    containerId,
    data
) {

    const container =
    document.getElementById(
        containerId
    );

    container.innerHTML = "";

    Object.entries(data)
    .forEach(
        ([key,value]) => {

            container.innerHTML += `

                <div class="metric-row">

                    <span>
                        ${key}
                    </span>

                    <strong>
                        ${value}
                    </strong>

                </div>

            `;

        }
    );

}