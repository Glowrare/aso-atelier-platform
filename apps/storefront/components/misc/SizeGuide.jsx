const SizeGuide = ({ male, kids }) => {
  return (
    <>
      <div className="overflow-x-auto p-4 text-base">
        <table className="min-w-full border-collapse border border-gray-300 text-center">
          <caption className="sr-only">Size measurements in inches</caption>
          <thead className="bg-gray-200">
            <tr>
              <th colSpan="1" rowSpan="2" className="align-middle">
                size (inches)
              </th>
              <th colSpan="2" className="text-center border-bottom">
                xs
              </th>
              <th colSpan="2" className="text-center border-bottom">
                s
              </th>
              <th colSpan="2" className="text-center border-bottom">
                m
              </th>
              <th colSpan="2" className="text-center border-bottom">
                l
              </th>
              <th colSpan="1" className="text-center border-bottom">
                xl
              </th>
              <th colSpan="1" className="text-center border-bottom">
                xxl
              </th>
            </tr>
            <tr>
              <th scope="col">00</th>
              <th scope="col">1/2</th>
              <th scope="col">3/4</th>
              <th scope="col">5/6</th>
              <th scope="col">7/8</th>
              <th scope="col">9/10</th>
              <th scope="col">11/12</th>
              <th scope="col">13/14</th>
              <th scope="col">15/16</th>
              <th scope="col">17/18</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" className="font-normal">bust</th>
              <td>32.5</td>
              <td>33.5</td>
              <td>34.5</td>
              <td>35.5</td>
              <td>36.5</td>
              <td>37.5</td>
              <td>39</td>
              <td>40.5</td>
              <td>42.5</td>
              <td>44.5</td>
            </tr>
            <tr>
              <th scope="row" className="font-normal">waist</th>
              <td>26</td>
              <td>27</td>
              <td>28</td>
              <td>29</td>
              <td>30</td>
              <td>31</td>
              <td>32.5</td>
              <td>34</td>
              <td>36</td>
              <td>38</td>
            </tr>
            <tr>
              <th scope="row" className="font-normal">hip</th>
              <td>35</td>
              <td>36</td>
              <td>37</td>
              <td>38</td>
              <td>39</td>
              <td>40</td>
              <td>41.5</td>
              <td>43</td>
              <td>45</td>
              <td>47</td>
            </tr>
          </tbody>
        </table>
        <div className="my-2">
          <h3 className="text-black font-bold uppercase">Measuring Tips</h3>
          <p>
            Use a loose measuring tape and take measurements directly on your
            body.
          </p>
          {!male ? (
            <ol className="list-decimal ms-4">
              <li className="">
                <h3 className="text-sm font-bold uppercase">
                  Bust Measurement
                </h3>
                <p>
                  Place the measuring tape under your arms and measure around
                  the fullest part of your chest while wearing a supportive bra.
                </p>
              </li>
              <li className="">
                <h3 className="text-sm font-bold uppercase">
                  Waist Measurement
                </h3>
                <p>
                  Measure your natural waistline; at the narrowest part of your
                  waist.
                </p>
              </li>
              <li className="">
                <h3 className="text-sm font-bold uppercase">Hip Measurement</h3>
                <p>
                  Stand with your feet together and measure around the widest
                  part of your hips.
                </p>
              </li>
              <li className="">
                <h3 className="text-sm font-bold uppercase">
                  Inseam Measurement
                </h3>
                <p>
                  Measure from the top of your inner thigh down to the bottom of
                  your ankle.
                </p>
              </li>
            </ol>
          ) : (
            <ol className="list-decimal ms-4">
              <li className="">
                <h3 className="text-sm font-bold uppercase">Chest</h3>
                <p>
                  Lift your arms slightly and measure around your body (without
                  a shirt is best), crossing over the fullest part of your
                  chest.
                </p>
              </li>
              <li className="">
                <h3 className="text-sm font-bold uppercase">Neck</h3>
                <p>
                  For casual shirts, find a collared shirt that fits your neck
                  well. Lay the collar flat on a table and measure the ”top”
                  edge of the collar. For dress shirts, measure around the base
                  of your own neck, keeping one finger between your neck and the
                  tape measure.
                </p>
              </li>
              <li className="">
                <h3 className="text-sm font-bold uppercase">Sleeve</h3>
                <p>
                  Place your hand on your hip with your arm bent at 90 degrees.
                  Measure from the middle of the back of your neck, across the
                  shoulder, and down your arm to the wrist.
                </p>
              </li>
              <li className="">
                <h3 className="text-sm font-bold uppercase">
                  Inseam Measurement
                </h3>
                <p>
                  Measure from the top of your inner thigh down to the bottom of
                  your ankle.
                </p>
              </li>
            </ol>
          )}
          {!male && !kids && (
            <svg width="450" height="700" viewBox="0 0 450 700" role="img" aria-label="Measurement locations: 1 bust, 2 waist, 3 hip, 4 inseam" className="mt-4 h-auto max-w-full">
              <title>Measurement locations</title>
              <desc>The four numbers correspond to the measuring tips above: bust, waist, hip and inseam.</desc>
              <g fill="#f5f5f5" stroke="#525252" strokeWidth="3" strokeLinejoin="round">
                <ellipse cx="285" cy="62" rx="27" ry="36" />
                <path d="M269 100v21l-40 15q-10 4-13 23l-24 170q-2 15 9 17t14-13l24-130 5 40q4 19-4 43-15 37-10 80l12 266q1 16 14 16t15-16l14-225 14 225q2 16 15 16t14-16l12-266q5-43-10-80-8-24-4-43l5-40 24 130q3 15 14 13t9-17l-24-170q-3-19-13-23l-40-15v-21" />
                <path d="M242 648l-11 18q-3 6 7 6h25l8-24m28 0 8 24h25q10 0 7-6l-11-18" />
              </g>
              <g fill="none" stroke="#737373" strokeWidth="2" strokeDasharray="6 5">
                <path d="M88 185h247M88 265h240M88 335h252M166 382v265" />
                <path d="M166 382h109M166 647h105" strokeDasharray="none" />
              </g>
              <g fill="#171717">
                <circle cx="55" cy="185" r="23" /><circle cx="55" cy="265" r="23" /><circle cx="55" cy="335" r="23" /><circle cx="166" cy="510" r="23" />
              </g>
              <g fill="white" fontSize="24" fontFamily="sans-serif" fontWeight="700" textAnchor="middle">
                <text x="55" y="193">1</text><text x="55" y="273">2</text><text x="55" y="343">3</text><text x="166" y="518">4</text>
              </g>
            </svg>
          )}
        </div>
      </div>
    </>
  );
};
export default SizeGuide;
