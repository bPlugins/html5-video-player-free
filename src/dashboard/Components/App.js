import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Demos from '../../../../bpl-tools/Admin/Demos';
import PricingBase from '../../../../bpl-tools/Admin/Pricing/Base';
import FeatureCompareBase from '../../../../bpl-tools/Admin/FeatureCompare/Base';
import OurPlugins from '../../../../bpl-tools/Admin/OurPlugins';
import Welcome from '../../../../bpl-tools/Admin/Welcome';

import Layout from './Layout';
import { demoInfo, pricingInfo, productInfo, welcomeInfo } from '../utils/data';

const App = (props) => {
    const { adminUrl } = props;

    return <Router>
        <Routes>
            <Route path='/' element={<Layout {...props} />}>
                <Route index element={<Welcome {...props} {...welcomeInfo(adminUrl, props.editor)} />} />

                <Route path='welcome' element={<Welcome {...props} {...welcomeInfo(adminUrl, props.editor)} />} />

                <Route path='demos' element={<Demos {...props} demoInfo={demoInfo} />} />

                <Route path='pricing' element={<PricingBase pricingInfo={pricingInfo} options={{}} product={productInfo} {...props} />} />

                <Route path='feature-comparison' element={<FeatureCompareBase plans={['free', 'pro']} product={productInfo} {...props} />} />

                <Route path='our-plugins' element={<OurPlugins {...props} />} />

                <Route path='*' element={<Navigate to='/welcome' replace />} />
            </Route>
        </Routes>
    </Router>
}
export default App;