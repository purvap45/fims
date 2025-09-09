function setErrorMsg(input, errorMsg) {
    if (!input || !errorMsg) return;
    let inputField = input.closest("div");
    // For radio buttons, walk up until you find a div with .errorMsg
    if (input.type === "radio") {
        while (inputField && !inputField.querySelector("span.errorMsg")) {
            inputField = inputField.parentElement;
        }
    }
    if (!inputField) return;
    const span = inputField.querySelector("span.errorMsg");
    if (!span) return;
    span.classList.add("errorMsg");
    input.classList.add("errorInput");
    span.innerText = errorMsg;
}

function validateMemberRow(row) {
    let valid = true;
    let nameInput = row.find('input[type="text"][name$="member_name"]')[0];
    let dobInput = row.find('input[type="date"][name$="member_dob"]')[0];
    let maritalInputs = row.find('input[type="radio"][name$="member_marital"]');
    let maritalChecked = maritalInputs.is(':checked');
    let wedDateInput = row.find('input[type="date"][name$="member_wedDate"]')[0];

    // Clear previous errors
    row.find('.errorMsg').text('');
    row.find('.errorInput').removeClass('errorInput');

    if (!nameInput.value.trim()) {
        setErrorMsg(nameInput, "FName is required.");
        valid = false;
    }
    if (!dobInput.value.trim()) {
        setErrorMsg(dobInput, "FDate of Birth is required.");
        valid = false;
    }
    if (!maritalChecked) {
        setErrorMsg(maritalInputs[0], "FPlease select Marital Status.");
        maritalInputs.addClass('errorInput');
        valid = false;
    } else {
        // If married, wedding date required
        let marriedVal = maritalInputs.filter(':checked').val();
        if (marriedVal && marriedVal.toLowerCase() === 'married') {
            if (!wedDateInput.value.trim()) {
                setErrorMsg(wedDateInput, "FWedding date is required if married.");
                valid = false;
            }
        }
    }
    if (!valid) {
        alert('Please fill all required fields for the current member before adding a new one.');
    }
    return valid;
}

function validateHobbyRows() {
    let firstHobbyInput = $('#hobby-container .hobby-row:first input[type="text"]')[0];
    let valid = true;
    // Clear previous error
    $('#hobby-container .hobby-row:first .errorMsg').text('');
    $(firstHobbyInput).removeClass('errorInput');
    if (!firstHobbyInput.value.trim()) {
        setErrorMsg(firstHobbyInput, 'At least one hobby is required.');
        valid = false;
    }
    return valid;
}

$(document).ready(function () {
    // toggle head wedding date 
    $('#wedding_date').hide();
    $('input[name="marital_status"]').on('change', function () {
        if ($(this).val().toLowerCase() === "married") {
            $('#wedding_date').show();
        } else {
            $('#wedding_date').hide();
            // Clear wedding date value for head
            $('input[name="wedding_date"]').val('');
        }
    });

    // toggle member wedding date 
    $('#member-container').on('change', 'input[type="radio"][name$="member_marital"]', function () {
        let memberRow = $(this).closest('.member-row');
        if ($(this).is(':checked') && $(this).val().toLowerCase() === "married") {
            memberRow.find('.member-wed').show();
        } else {
            // Hide and clear wedding date
            memberRow.find('.member-wed').hide();
            memberRow.find('input[name$="member_wedDate"]').val('');
        }
    });

    // Add Hobby
    // let formIdx = {{ formset.total_form_count|add:"-1" }};
    let formIdx = $('#id_hobbies-TOTAL_FORMS').val();

    $('#addHobby').click(function () {
        if (!validateHobbyRows()) return;
        let lastInput = $('#hobby-container .hobby-row:last input[type="text"]');
        if (lastInput.val().trim() === "") {
            alert("Please fill the current hobby before adding a new one.");
            lastInput.focus();
            return;
        }
        $('#hobby-container').append($('#hobby-container .hobby-row:last').clone().find('input').each(function () {
            let name = $(this).attr('name').replace(/-\d+-/, '-' + formIdx + '-');
            let id = $(this).attr('id').replace(/-\d+-/, '-' + formIdx + '-');
            $(this).attr('name', name);
            $(this).attr('id', id);
            $(this).val('');
        }).end().find('input[name$=-id]').val('').end().find('.removeHobby').show().end());

        formIdx++;
        $('#id_hobbies-TOTAL_FORMS').val(formIdx);
    });

    $('#hobby-container').on('click', '.removeHobby', function () {
        $(this).closest('.hobby-row').remove();
        formIdx--;
        $('#id_hobbies-TOTAL_FORMS').val(formIdx);
    });
    $('.removeHobby').hide();

    // Add Member 
    let memberIdx = $('#id_members-TOTAL_FORMS').val();

    $('#addMember').click(function () {
        let lastRow = $('#member-container .member-row:last');
        // First, do frontend validation
        if (!validateMemberRow(lastRow)) return; // If invalid, stop here
        // If valid, proceed to add new member row
        let newRow = lastRow.clone();

        // Update names and ids for all inputs in the new row
        newRow.find('input,select,textarea').each(function () {
            let name = $(this).attr('name');
            if (name) {
                name = name.replace(/-\d+-/, '-' + memberIdx + '-');
                $(this).attr('name', name);
            }
            let id = $(this).attr('id');
            if (id) {
                id = id.replace(/-\d+-/, '-' + memberIdx + '-');
                $(this).attr('id', id);
            }
            // Clear value only in the new row
            if ($(this).is(':radio') || $(this).is(':checkbox')) {
                $(this).prop('checked', false);
            } else {
                $(this).val('');
            }
        });

        // Now show the remove button in the new row
        newRow.find('.removeMember').show();

        $('#member-container').append(newRow);
        newRow.find('.member-wed').hide();
        memberIdx++;
        $('#id_members-TOTAL_FORMS').val(memberIdx);
    });

    $('#member-container').on('click', '.removeMember', function () {
        $(this).closest('.member-row').remove();
        memberIdx--;
        $('#id_members-TOTAL_FORMS').val(memberIdx);
    });
    $('.removeMember').hide();

});

